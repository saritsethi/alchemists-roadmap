import { openai } from "@workspace/integrations-openai-ai-server";
import { logger } from "./logger";

export interface Persona {
  role: string;
  orgSize?: string;
  industry: string;
  aiMaturity: string;
  primaryGoal: string;
  biggestBarrier: string;
  timeHorizon: string;
  industryConcern?: string;
}

export interface BucketAnswer {
  question: string;
  answer: string;
}

export interface BucketAnswers {
  automation: BucketAnswer[];
  literacy: BucketAnswer[];
  risk: BucketAnswer[];
}

export interface RoadmapSectionReference {
  title: string;
  url: string;
  source: string;
}

export interface RoadmapSectionInfluencedBy {
  name: string;
  company: string;
}

export interface RoadmapSection {
  id: string;
  title: string;
  phase: string;
  timeframe: string;
  actions: string[];
  priority: "high" | "medium" | "low";
  bucket: "automation" | "literacy" | "risk";
  influencedBy?: RoadmapSectionInfluencedBy | null;
  references?: RoadmapSectionReference[];
}

export interface RoadmapResult {
  mermaidDiagram: string;
  sections: RoadmapSection[];
  wisdomInsight: string;
  title: string;
}

export interface CouncilMember {
  name: string;
  angle: string;
  critique: string;
  recommendation: string;
  severity: "concern" | "suggestion" | "praise";
}

export interface GuestContext {
  id: string;
  name: string;
  title: string;
  company: string;
  episodeContext: string;
  episodeUrl?: string;
}

function personaToString(persona: Persona): string {
  return [
    `Role: ${persona.role}`,
    persona.orgSize ? `Organization Size: ${persona.orgSize}` : "",
    `Industry: ${persona.industry}`,
    `AI Maturity: ${persona.aiMaturity}`,
    `Primary Goal: ${persona.primaryGoal}`,
    `Biggest Barrier: ${persona.biggestBarrier}`,
    `Time Horizon: ${persona.timeHorizon}`,
    persona.industryConcern ? `Industry-Specific Concern: ${persona.industryConcern}` : "",
  ].filter(Boolean).join("\n");
}

function bucketAnswersToString(buckets: BucketAnswers): string {
  const format = (name: string, answers: BucketAnswer[]) =>
    `${name}:\n${answers.map((a) => `  Q: ${a.question}\n  A: ${a.answer}`).join("\n")}`;
  return [
    format("Automation (The Hand)", buckets.automation),
    format("AI Literacy (The Mind)", buckets.literacy),
    format("Risk Management (The Shield)", buckets.risk),
  ].join("\n\n");
}

async function callAI(systemPrompt: string, userPrompt: string, json = true): Promise<string> {
  const response = await openai.chat.completions.create({
    model: "gpt-5.2",
    max_completion_tokens: 8192,
    response_format: json ? { type: "json_object" } : undefined,
    messages: [
      { role: "system", content: systemPrompt },
      { role: "user", content: userPrompt },
    ],
  });
  return response.choices[0]?.message?.content ?? "";
}

export async function rankGuestsWithAI(
  persona: Persona,
  guests: Array<{ id: string; name: string; title: string; company: string; specialty: string }>
): Promise<Array<{ id: string; score: number; reasoning: string }>> {
  const systemPrompt = `You are an expert advisor helping match podcast guests to a business leader's needs.
Given a persona and a list of podcast guests, rank how relevant each guest is.
Respond ONLY with valid JSON.`;

  const guestList = guests
    .map((g) => `- id: "${g.id}", name: "${g.name}", title: "${g.title}" at ${g.company}, specialty: "${g.specialty}"`)
    .join("\n");

  const userPrompt = `Rank these podcast guests by relevance to this leader:

${personaToString(persona)}

Guests:
${guestList}

For each guest, give a relevance score from 0.0 to 1.0 and a brief 1-sentence reasoning.
Higher scores = more relevant to this leader's role, industry, AI maturity, and goals.

Respond with:
{
  "rankings": [
    { "id": "guest-id", "score": 0.95, "reasoning": "one sentence" }
  ]
}`;

  try {
    const raw = await callAI(systemPrompt, userPrompt);
    const parsed = JSON.parse(raw) as {
      rankings: Array<{ id: string; score: number; reasoning: string }>;
    };
    return parsed.rankings;
  } catch (err) {
    logger.error({ err }, "AI guest ranking failed, falling back to heuristic");
    return [];
  }
}

export async function generateStrategyRoadmap(
  persona: Persona,
  bucketAnswers: BucketAnswers,
  selectedGuestIds: string[],
  guestContexts: GuestContext[] = []
): Promise<RoadmapResult> {
  const systemPrompt = `You are the Oracle — an AI strategy advisor who speaks with authority and precision. 
You generate highly personalized AI transformation roadmaps for business leaders.
Your roadmaps are actionable, specific to the user's context, and structured for immediate execution.
Respond ONLY with valid JSON matching the schema exactly.`;

  const selectedGuests = guestContexts.filter((g) =>
    selectedGuestIds.includes(g.id)
  );

  const guestSection =
    selectedGuests.length > 0
      ? `Featured Expert Advisors (incorporate their perspectives into the roadmap):
${selectedGuests
  .map(
    (g) =>
      `- ${g.name} (${g.title} at ${g.company}): ${g.episodeContext.slice(0, 300)}${g.episodeUrl ? ` | Episode: ${g.episodeUrl}` : ""}`
  )
  .join("\n")}`
      : "";

  const userPrompt = `Generate a comprehensive AI transformation roadmap for this leader:

${personaToString(persona)}

Discovery Answers:
${bucketAnswersToString(bucketAnswers)}

${guestSection}

Create a roadmap with 6-9 sections covering all three pillars:
- Automation (The Hand): workflow automation, time savings, process AI
- AI Literacy (The Mind): training, culture change, upskilling
- Risk Management (The Shield): governance, security, ethics

For each section where you draw on a featured expert's perspective, set "influencedBy" to their name and company.
For each section, include 1-3 "references" — podcast episodes, articles, or frameworks that support the recommendation.
If an expert has an episodeUrl, include it as a reference with source "Lenny's Podcast".

Respond with this JSON structure:
{
  "title": "string (evocative title for this specific leader's roadmap)",
  "wisdomInsight": "string (2-3 sentence Oracle-voice summary of their unique AI journey)",
  "mermaidDiagram": "string (a Mermaid.js gantt diagram showing the timeline of all sections)",
  "sections": [
    {
      "id": "string (snake_case unique id)",
      "title": "string",
      "phase": "string (Phase 1, Phase 2, or Phase 3)",
      "timeframe": "string (e.g. 'Month 1-2', 'Q2', 'Month 6-12')",
      "actions": ["string (3-5 specific, actionable steps)"],
      "priority": "high|medium|low",
      "bucket": "automation|literacy|risk",
      "influencedBy": { "name": "string", "company": "string" } or null,
      "references": [
        { "title": "string", "url": "string", "source": "string" }
      ]
    }
  ]
}

The Mermaid gantt diagram must use this format:
gantt
    title [Roadmap Title]
    dateFormat YYYY-MM-DD
    section [section title]
    [task name] : [start], [duration]

Make the mermaidDiagram specifically tailored to the user's timeHorizon of "${persona.timeHorizon}".
Make ALL content deeply specific to ${persona.role} in ${persona.industry} with ${persona.aiMaturity} AI maturity.`;

  const raw = await callAI(systemPrompt, userPrompt);
  try {
    return JSON.parse(raw) as RoadmapResult;
  } catch (err) {
    logger.error({ err, raw }, "Failed to parse roadmap JSON");
    throw new Error("Failed to generate roadmap");
  }
}

export async function generateCouncilCritique(
  roadmap: RoadmapResult,
  persona: Persona
): Promise<CouncilMember[]> {
  const systemPrompt = `You are three expert council members conducting a rigorous review of an AI transformation roadmap.
Each member has a distinct perspective and communication style.
Respond ONLY with valid JSON.`;

  const userPrompt = `Review this AI transformation roadmap for a ${persona.role} in ${persona.industry}:

Roadmap Title: ${roadmap.title}
Sections: ${roadmap.sections.map((s) => `${s.title} (${s.phase}, ${s.bucket})`).join(", ")}
Oracle Insight: ${roadmap.wisdomInsight}

Generate critiques from exactly 3 council members. Each must:
1. Come from a distinctly different angle (e.g. Risk & Compliance, Growth & Scale, Operational Efficiency)
2. Reference specific sections of the roadmap
3. Be actionable and constructive — not generic

Respond with:
{
  "council": [
    {
      "name": "string (a distinct council member name and title)",
      "angle": "string (their area of expertise: e.g. 'Risk & Compliance')",
      "critique": "string (2-3 sentences specific to this roadmap)",
      "recommendation": "string (1-2 concrete suggestions)",
      "severity": "concern|suggestion|praise"
    }
  ]
}`;

  const raw = await callAI(systemPrompt, userPrompt);
  try {
    const parsed = JSON.parse(raw) as { council: CouncilMember[] };
    const angles = parsed.council.map((m) => m.angle.toLowerCase());
    const uniqueAngles = new Set(angles);
    if (uniqueAngles.size < angles.length) {
      logger.warn(
        { angles },
        "Council critique returned non-unique angles; model did not follow instructions"
      );
    }
    return parsed.council;
  } catch (err) {
    logger.error({ err, raw }, "Failed to parse critique JSON");
    throw new Error("Failed to generate critique");
  }
}

export async function refineRoadmapSection(
  section: RoadmapSection,
  insight: string,
  guestName: string,
  persona: Persona
): Promise<{ refinedSection: RoadmapSection; changeDescription: string }> {
  const systemPrompt = `You are the Oracle, refining a roadmap section based on expert insight.
Respond ONLY with valid JSON.`;

  const userPrompt = `Refine this roadmap section based on expert insight from ${guestName}:

Current Section:
Title: ${section.title}
Phase: ${section.phase}
Timeframe: ${section.timeframe}
Actions: ${section.actions.join(", ")}
Priority: ${section.priority}

Expert Insight from ${guestName}: "${insight}"

User Context: ${persona.role} in ${persona.industry}, goal: ${persona.primaryGoal}

Respond with:
{
  "refinedSection": {
    "id": "${section.id}",
    "title": "string (may be updated)",
    "phase": "${section.phase}",
    "timeframe": "string (may be adjusted)",
    "actions": ["string (updated list of 3-5 actions incorporating the insight)"],
    "priority": "high|medium|low",
    "bucket": "${section.bucket}",
    "influencedBy": { "name": "${guestName}", "company": "their company" },
    "references": []
  },
  "changeDescription": "string (1-2 sentences describing what changed and why)"
}`;

  const raw = await callAI(systemPrompt, userPrompt);
  try {
    const result = JSON.parse(raw) as { refinedSection: RoadmapSection; changeDescription: string };
    if (!result.refinedSection.influencedBy) {
      result.refinedSection.influencedBy = { name: guestName, company: "" };
    }
    if (!result.refinedSection.references) {
      result.refinedSection.references = section.references ?? [];
    }
    return result;
  } catch (err) {
    logger.error({ err, raw }, "Failed to parse refine JSON");
    throw new Error("Failed to refine section");
  }
}

export async function askGuestQuestion(
  guestName: string,
  episodeContext: string,
  question: string,
  persona: Persona,
  roadmapContext?: string
): Promise<{ answer: string; affectedSection?: string }> {
  const systemPrompt = `You are ${guestName}, a seasoned expert appearing on a podcast. 
You speak authentically in first person, drawing on your documented expertise and perspectives.
Your response should be grounded in your known viewpoints and episode insights.
Context about you and your perspective: ${episodeContext}
Respond ONLY with valid JSON.`;

  const userPrompt = `A ${persona.role} in ${persona.industry} is asking you a question.
Their AI maturity level: ${persona.aiMaturity}
Their primary goal: ${persona.primaryGoal}
Their biggest barrier: ${persona.biggestBarrier}

${roadmapContext ? `They have generated an AI roadmap. Here is context:\n${roadmapContext.substring(0, 500)}\n` : ""}

Their question: "${question}"

Respond in your authentic voice with practical, experience-backed advice. Be specific, not generic.
If your answer is particularly relevant to a specific phase (e.g. 'Automation', 'AI Literacy', or 'Risk Management'), mention it.

Respond with:
{
  "answer": "string (your response in first person, 150-300 words, specific and actionable)",
  "affectedSection": "string|null (the roadmap bucket most affected: 'automation', 'literacy', or 'risk', or null if not applicable)"
}`;

  const raw = await callAI(systemPrompt, userPrompt);
  try {
    return JSON.parse(raw) as { answer: string; affectedSection?: string };
  } catch (err) {
    logger.error({ err, raw }, "Failed to parse guest answer JSON");
    throw new Error("Failed to get guest response");
  }
}
