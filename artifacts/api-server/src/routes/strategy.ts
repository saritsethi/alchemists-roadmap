import { Router, type IRouter } from "express";
import {
  GenerateStrategyBody,
  GenerateStrategyResponse,
  CritiqueStrategyBody,
  CritiqueStrategyResponse,
  RefineStrategyBody,
  RefineStrategyResponse,
} from "@workspace/api-zod";
import {
  generateStrategyRoadmap,
  generateCouncilCritique,
  refineRoadmapSection,
} from "../lib/ai-service";
import { fetchGuestList } from "../lib/mcp-client";
import { GUESTS } from "../lib/guests-data";
import { validate } from "../middlewares/validate";

const router: IRouter = Router();

router.post(
  "/strategy/generate",
  validate({ body: GenerateStrategyBody }),
  async (req, res): Promise<void> => {
    const { persona, bucketAnswers, selectedGuestIds } = req.body as {
      persona: Parameters<typeof generateStrategyRoadmap>[0];
      bucketAnswers: Parameters<typeof generateStrategyRoadmap>[1];
      selectedGuestIds?: string[];
    };

    try {
      const allGuests = await fetchGuestList(GUESTS);
      const guestContexts = allGuests.map((g) => ({
        id: g.id,
        name: g.name,
        title: g.title,
        company: g.company,
        episodeContext: g.episodeContext,
        episodeUrl: g.episodeUrl,
      }));

      const roadmap = await generateStrategyRoadmap(
        persona,
        bucketAnswers,
        selectedGuestIds ?? [],
        guestContexts
      );

      res.json(GenerateStrategyResponse.parse(roadmap));
    } catch (err) {
      req.log.error({ err }, "Failed to generate strategy roadmap");
      res.status(500).json({ error: "Failed to generate strategy roadmap" });
    }
  }
);

router.post(
  "/strategy/critique",
  validate({ body: CritiqueStrategyBody }),
  async (req, res): Promise<void> => {
    const { roadmap, persona } = req.body as {
      roadmap: Parameters<typeof generateCouncilCritique>[0];
      persona: Parameters<typeof generateCouncilCritique>[1];
    };

    try {
      const council = await generateCouncilCritique(roadmap, persona);
      res.json(CritiqueStrategyResponse.parse({ council }));
    } catch (err) {
      req.log.error({ err }, "Failed to generate council critique");
      res.status(500).json({ error: "Failed to generate council critique" });
    }
  }
);

router.post(
  "/strategy/refine",
  validate({ body: RefineStrategyBody }),
  async (req, res): Promise<void> => {
    const { sectionId, currentSection, insight, guestName, persona } =
      req.body as {
        sectionId: string;
        currentSection: Parameters<typeof refineRoadmapSection>[0];
        insight: string;
        guestName: string;
        persona: Parameters<typeof refineRoadmapSection>[3];
      };

    if (sectionId !== currentSection.id) {
      res.status(400).json({
        error: "sectionId does not match currentSection.id",
        issues: [
          {
            code: "custom",
            path: ["sectionId"],
            message: `sectionId "${sectionId}" must match currentSection.id "${currentSection.id}"`,
          },
        ],
      });
      return;
    }

    try {
      const result = await refineRoadmapSection(
        currentSection,
        insight,
        guestName,
        persona
      );

      res.json(RefineStrategyResponse.parse(result));
    } catch (err) {
      req.log.error({ err }, "Failed to refine strategy section");
      res.status(500).json({ error: "Failed to refine strategy section" });
    }
  }
);

export default router;
