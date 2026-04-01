import { Router, type IRouter } from "express";
import {
  ListGuestsResponse,
  AskGuestBody,
  AskGuestParams,
  AskGuestResponse,
} from "@workspace/api-zod";
import { getGuestById, GUESTS, rankGuestsForPersona } from "../lib/guests-data";
import { askGuestQuestion, rankGuestsWithAI, type Persona } from "../lib/ai-service";
import { fetchGuestList, fetchGuestEpisodeContext } from "../lib/mcp-client";
import { validate } from "../middlewares/validate";
import { logger } from "../lib/logger";

const router: IRouter = Router();

router.get("/guests", async (req, res): Promise<void> => {
  const allGuests = await fetchGuestList(GUESTS);

  let rankedGuests = allGuests;

  const rawPersona = req.query["persona"];
  if (rawPersona && typeof rawPersona === "string") {
    try {
      const persona = JSON.parse(decodeURIComponent(rawPersona)) as Persona;

      const compact = allGuests.map((g) => ({
        id: g.id,
        name: g.name,
        title: g.title,
        company: g.company,
        specialty: g.specialty,
      }));

      const aiRankings = await rankGuestsWithAI(persona, compact);

      if (aiRankings.length > 0) {
        const scoreMap = new Map(aiRankings.map((r) => [r.id, r.score]));
        rankedGuests = allGuests
          .map((g) => ({
            ...g,
            relevanceScore: scoreMap.has(g.id) ? scoreMap.get(g.id)! : (g.relevanceScore ?? 0),
          }))
          .sort((a, b) => b.relevanceScore - a.relevanceScore);
        logger.info({ count: rankedGuests.length }, "AI-ranked guests for persona");
      } else {
        rankedGuests = rankGuestsForPersona(persona).map((g) => ({
          ...g,
          relevanceScore: g.relevanceScore ?? 0,
        }));
      }
    } catch (err) {
      logger.warn({ err: (err as Error).message }, "Failed to parse persona for guest ranking, using default order");
    }
  }

  const guests = rankedGuests.map((g) => ({
    id: g.id,
    name: g.name,
    title: g.title,
    company: g.company,
    bio: g.bio,
    fatefulInsight: g.fatefulInsight,
    specialty: g.specialty,
    imageUrl: g.imageUrl ?? null,
    relevanceScore: g.relevanceScore ?? 0,
    episodeUrl: g.episodeUrl ?? null,
  }));

  res.json(ListGuestsResponse.parse({ guests }));
});

router.post(
  "/guests/:guestId/ask",
  validate({ params: AskGuestParams, body: AskGuestBody }),
  async (req, res): Promise<void> => {
    const { guestId } = req.params as { guestId: string };

    const allGuests = await fetchGuestList(GUESTS);
    const guest =
      allGuests.find((g) => g.id === guestId) ?? getGuestById(guestId);

    if (!guest) {
      res.status(404).json({ error: "Guest not found" });
      return;
    }

    const { question, persona, roadmapContext } = req.body as {
      question: string;
      persona: Parameters<typeof askGuestQuestion>[3];
      roadmapContext?: string | null;
    };

    const episodeContext = await fetchGuestEpisodeContext(
      guest.name,
      guest.episodeContext
    );

    try {
      const result = await askGuestQuestion(
        guest.name,
        episodeContext,
        question,
        persona,
        roadmapContext ?? undefined
      );

      res.json(
        AskGuestResponse.parse({
          answer: result.answer,
          guestName: guest.name,
          affectedSection: result.affectedSection ?? null,
        })
      );
    } catch (err) {
      req.log.error({ err }, "Failed to get guest response");
      res.status(500).json({ error: "Failed to get guest response" });
    }
  }
);

export default router;
