import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StreamableHTTPClientTransport } from "@modelcontextprotocol/sdk/client/streamableHttp.js";
import { logger } from "./logger";
import type { GuestData } from "./guests-data";

const MCP_URL = "https://mcp.lennysdata.com/mcp";
const CACHE_TTL_MS = 15 * 60 * 1000;
const PAGE_SIZE = 100;
const MAX_PAGES = 10;

interface CachedEpisodeContext {
  context: string;
  cachedAt: number;
}

interface CachedGuestList {
  guests: GuestData[];
  cachedAt: number;
}

const episodeContextCache = new Map<string, CachedEpisodeContext>();
let guestListCache: CachedGuestList | null = null;

async function createMcpClient(): Promise<Client> {
  const headers: Record<string, string> = {
    Accept: "application/json, text/event-stream",
  };
  if (process.env.LENNYS_MCP_API_KEY) {
    headers["Authorization"] = `Bearer ${process.env.LENNYS_MCP_API_KEY}`;
  }

  const transport = new StreamableHTTPClientTransport(new URL(MCP_URL), {
    requestInit: { headers },
  });

  const client = new Client(
    { name: "alchemist-roadmap", version: "1.0.0" },
    { capabilities: {} }
  );

  await client.connect(transport);
  return client;
}

function extractTextFromToolResult(result: unknown): string {
  if (!result || typeof result !== "object") return "";
  const r = result as Record<string, unknown>;
  const content = r["content"];
  if (!Array.isArray(content)) return "";
  return content
    .filter((c): c is { type: string; text: string } => c?.type === "text")
    .map((c) => c.text)
    .join("\n")
    .trim();
}

interface McpEpisode {
  id?: string;
  title?: string;
  guest?: string;
  guestName?: string;
  description?: string;
  summary?: string;
  topics?: string[];
  published_at?: string;
  url?: string;
}

function parseEpisodes(text: string): McpEpisode[] {
  try {
    const parsed = JSON.parse(text);
    if (Array.isArray(parsed)) return parsed;
    if (Array.isArray(parsed.episodes)) return parsed.episodes;
    if (Array.isArray(parsed.results)) return parsed.results;
    return [];
  } catch {
    return [];
  }
}

function mapMcpEpisodesToGuests(
  episodes: McpEpisode[],
  localFallbacks: GuestData[]
): GuestData[] {
  const seen = new Set<string>();
  const result: GuestData[] = [];

  for (const ep of episodes) {
    const guestName = ep.guest ?? ep.guestName ?? ep.title ?? "";
    if (!guestName || seen.has(guestName.toLowerCase())) continue;
    seen.add(guestName.toLowerCase());

    const local = localFallbacks.find(
      (g) => g.name.toLowerCase() === guestName.toLowerCase()
    );

    const episodeSummary =
      ep.summary ?? ep.description ?? local?.episodeContext ?? "";
    const bioText =
      ep.description ?? ep.summary ?? local?.bio ?? `Expert guest: ${guestName}`;

    result.push({
      id: local?.id ?? guestName.toLowerCase().replace(/\s+/g, "-"),
      name: guestName,
      title: local?.title ?? "Podcast Guest",
      company: local?.company ?? "",
      bio: bioText.slice(0, 400),
      fatefulInsight:
        local?.fatefulInsight ??
        `${guestName} shares expert insights from their episode.`,
      specialty: local?.specialty ?? "AI Strategy",
      imageUrl: local?.imageUrl ?? null,
      relevanceScore: local?.relevanceScore ?? 0,
      episodeContext: episodeSummary,
      episodeUrl: ep.url ?? local?.episodeUrl,
      industries: local?.industries ?? [],
      roles: local?.roles ?? [],
      maturities: local?.maturities ?? [],
    });
  }

  for (const local of localFallbacks) {
    if (!seen.has(local.name.toLowerCase())) {
      result.push(local);
    }
  }

  return result;
}

async function fetchAllEpisodesFromMcp(client: Client): Promise<McpEpisode[]> {
  const allEpisodes: McpEpisode[] = [];

  try {
    const bigResult = await client.callTool({
      name: "list_episodes",
      arguments: { limit: 500 },
    });
    const bigText = extractTextFromToolResult(bigResult);
    if (bigText) {
      const episodes = parseEpisodes(bigText);
      if (episodes.length > 0) {
        logger.info({ count: episodes.length }, "MCP single-call fetched all episodes");
        return episodes;
      }
    }
  } catch {
    logger.debug("MCP large-limit call failed, trying pagination");
  }

  let page = 0;
  while (page < MAX_PAGES) {
    const offset = page * PAGE_SIZE;
    let pageEpisodes: McpEpisode[] = [];

    try {
      const result = await client.callTool({
        name: "list_episodes",
        arguments: { limit: PAGE_SIZE, offset },
      });
      const text = extractTextFromToolResult(result);
      pageEpisodes = text ? parseEpisodes(text) : [];
    } catch {
      try {
        const result = await client.callTool({
          name: "list_episodes",
          arguments: { limit: PAGE_SIZE, page },
        });
        const text = extractTextFromToolResult(result);
        pageEpisodes = text ? parseEpisodes(text) : [];
      } catch {
        logger.debug({ page }, "MCP pagination page failed, stopping");
        break;
      }
    }

    if (pageEpisodes.length === 0) break;

    allEpisodes.push(...pageEpisodes);
    logger.debug({ page, count: pageEpisodes.length, total: allEpisodes.length }, "MCP page fetched");

    if (pageEpisodes.length < PAGE_SIZE) break;
    page++;
  }

  return allEpisodes;
}

export async function fetchGuestList(
  localFallback: GuestData[]
): Promise<GuestData[]> {
  if (
    guestListCache &&
    Date.now() - guestListCache.cachedAt < CACHE_TTL_MS
  ) {
    logger.debug("MCP cache hit for guest list");
    return guestListCache.guests;
  }

  let client: Client | null = null;
  try {
    client = await createMcpClient();

    let episodes = await fetchAllEpisodesFromMcp(client);

    if (!episodes.length) {
      try {
        const searchResult = await client.callTool({
          name: "search_episodes",
          arguments: { query: "AI strategy product growth", limit: 50 },
        });
        const searchText = extractTextFromToolResult(searchResult);
        if (searchText) {
          episodes = parseEpisodes(searchText);
        }
      } catch {
        logger.debug("MCP search fallback also failed");
      }
    }

    const guests =
      episodes.length > 0
        ? mapMcpEpisodesToGuests(episodes, localFallback)
        : localFallback;

    guestListCache = { guests, cachedAt: Date.now() };
    logger.info({ count: guests.length }, "MCP guest list fetched and cached");
    return guests;
  } catch (err) {
    logger.warn(
      { err: (err as Error).message },
      "MCP guest list unavailable, using local fallback"
    );
    guestListCache = { guests: localFallback, cachedAt: Date.now() };
    return localFallback;
  } finally {
    if (client) {
      try {
        await client.close();
      } catch {
        /* ignore close errors */
      }
    }
  }
}

export async function fetchGuestEpisodeContext(
  guestName: string,
  localFallback: string
): Promise<string> {
  const cached = episodeContextCache.get(guestName);
  if (cached && Date.now() - cached.cachedAt < CACHE_TTL_MS) {
    logger.debug({ guestName }, "MCP cache hit for episode context");
    return cached.context;
  }

  let client: Client | null = null;
  try {
    client = await createMcpClient();

    let context = "";

    const searchResult = await client.callTool({
      name: "search_episodes",
      arguments: { query: guestName, limit: 3 },
    });
    const searchText = extractTextFromToolResult(searchResult);

    if (searchText) {
      const episodes = parseEpisodes(searchText);
      const ep = episodes[0];
      if (ep) {
        context = ep.summary ?? ep.description ?? searchText;
      } else {
        context = searchText;
      }
    }

    if (!context) {
      const listResult = await client.callTool({
        name: "list_episodes",
        arguments: { guest: guestName, limit: 3 },
      });
      context = extractTextFromToolResult(listResult) || localFallback;
    }

    episodeContextCache.set(guestName, { context, cachedAt: Date.now() });
    logger.info({ guestName }, "MCP episode context fetched and cached");
    return context;
  } catch (err) {
    logger.warn(
      { err: (err as Error).message, guestName },
      "MCP unavailable, using local episode context fallback"
    );
    episodeContextCache.set(guestName, {
      context: localFallback,
      cachedAt: Date.now(),
    });
    return localFallback;
  } finally {
    if (client) {
      try {
        await client.close();
      } catch {
        /* ignore close errors */
      }
    }
  }
}

export function clearMcpCache(): void {
  episodeContextCache.clear();
  guestListCache = null;
}
