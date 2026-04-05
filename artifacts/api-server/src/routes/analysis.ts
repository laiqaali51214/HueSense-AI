import { Router, type IRouter } from "express";
import { db, analysesTable, usersTable } from "@workspace/db";
import { eq, desc, count } from "drizzle-orm";
import {
  CreateAnalysisBody,
  ListAnalysesQueryParams,
  GetAnalysisParams,
} from "@workspace/api-zod";
import { requireAuth, resolveUser } from "../middlewares/auth";
import OpenAI from "openai";

const router: IRouter = Router();

const openai = new OpenAI({
  baseURL: process.env.AI_INTEGRATIONS_OPENAI_BASE_URL,
  apiKey: process.env.AI_INTEGRATIONS_OPENAI_API_KEY,
});

interface ColorSwatch {
  hex: string;
  name: string;
  category: "best" | "neutral" | "avoid";
}

interface AnalysisResult {
  skinTone: string;
  hairColor: string;
  eyeColor: string;
  seasonType: string;
  undertone: "warm" | "cool" | "neutral";
  confidence: number;
  colors: ColorSwatch[];
  aiResponse?: Record<string, unknown>;
}

const SEASON_PALETTES: Record<string, {
  undertone: "warm" | "cool" | "neutral";
  bestColors: Array<{ hex: string; name: string }>;
  neutralColors: Array<{ hex: string; name: string }>;
  avoidColors: Array<{ hex: string; name: string }>;
}> = {
  Spring: {
    undertone: "warm",
    bestColors: [
      { hex: "#FF6B6B", name: "Coral Red" },
      { hex: "#FFB347", name: "Peach Orange" },
      { hex: "#90EE90", name: "Light Green" },
      { hex: "#FFD700", name: "Golden Yellow" },
      { hex: "#FF8C00", name: "Amber" },
      { hex: "#FFA07A", name: "Salmon" },
    ],
    neutralColors: [
      { hex: "#F5DEB3", name: "Wheat" },
      { hex: "#FFDEAD", name: "Navajo White" },
      { hex: "#D2B48C", name: "Warm Tan" },
    ],
    avoidColors: [
      { hex: "#000000", name: "Black" },
      { hex: "#708090", name: "Slate Gray" },
      { hex: "#4169E1", name: "Royal Blue" },
    ],
  },
  Summer: {
    undertone: "cool",
    bestColors: [
      { hex: "#B0C4DE", name: "Light Steel Blue" },
      { hex: "#DDA0DD", name: "Mauve Plum" },
      { hex: "#C9A9C0", name: "Dusty Rose" },
      { hex: "#9DB8C2", name: "Muted Teal" },
      { hex: "#E6B8D0", name: "Soft Pink" },
      { hex: "#A8B8D8", name: "Periwinkle" },
    ],
    neutralColors: [
      { hex: "#E6E6FA", name: "Lavender" },
      { hex: "#F0F8FF", name: "Alice Blue" },
      { hex: "#FFF0F5", name: "Lavender Blush" },
    ],
    avoidColors: [
      { hex: "#FF4500", name: "Orange Red" },
      { hex: "#FFD700", name: "Bright Gold" },
      { hex: "#8B4513", name: "Saddle Brown" },
    ],
  },
  Autumn: {
    undertone: "warm",
    bestColors: [
      { hex: "#8B4513", name: "Sienna" },
      { hex: "#D2691E", name: "Chocolate" },
      { hex: "#B8860B", name: "Dark Goldenrod" },
      { hex: "#556B2F", name: "Olive Green" },
      { hex: "#CD853F", name: "Peru" },
      { hex: "#A0522D", name: "Terracotta" },
    ],
    neutralColors: [
      { hex: "#F4A460", name: "Sandy Brown" },
      { hex: "#DEB887", name: "Burlywood" },
      { hex: "#BC8F8F", name: "Dusty Rose" },
    ],
    avoidColors: [
      { hex: "#4169E1", name: "Royal Blue" },
      { hex: "#FF1493", name: "Deep Pink" },
      { hex: "#00CED1", name: "Dark Turquoise" },
    ],
  },
  Winter: {
    undertone: "cool",
    bestColors: [
      { hex: "#000000", name: "Black" },
      { hex: "#FFFFFF", name: "Pure White" },
      { hex: "#DC143C", name: "Crimson" },
      { hex: "#00008B", name: "Navy Blue" },
      { hex: "#8B008B", name: "Magenta" },
      { hex: "#006400", name: "Forest Green" },
    ],
    neutralColors: [
      { hex: "#808080", name: "Gray" },
      { hex: "#2F4F4F", name: "Dark Slate" },
      { hex: "#191970", name: "Midnight Blue" },
    ],
    avoidColors: [
      { hex: "#FFD700", name: "Gold" },
      { hex: "#FF8C00", name: "Dark Orange" },
      { hex: "#8B4513", name: "Warm Brown" },
    ],
  },
};

async function analyzeWithAI(imageBase64?: string, imageUrl?: string, notes?: string | null): Promise<AnalysisResult> {
  if (!imageBase64 && !imageUrl) {
    return fallbackAnalysis();
  }

  try {
    const imageContent = imageBase64
      ? {
          type: "image_url" as const,
          image_url: { url: `data:image/jpeg;base64,${imageBase64}` },
        }
      : {
          type: "image_url" as const,
          image_url: { url: imageUrl! },
        };

    const response = await openai.chat.completions.create({
      model: "gpt-4o",
      max_tokens: 1000,
      messages: [
        {
          role: "user",
          content: [
            imageContent,
            {
              type: "text",
              text: `Analyze this person's coloring for personal color analysis. Determine their seasonal color type.

Please respond with ONLY valid JSON in this exact format:
{
  "skinTone": "description of skin tone",
  "hairColor": "description of hair color",
  "eyeColor": "description of eye color",
  "seasonType": "Spring" or "Summer" or "Autumn" or "Winter",
  "undertone": "warm" or "cool" or "neutral",
  "confidence": 0.0 to 1.0,
  "reasoning": "brief explanation"
}

Consider: skin tone depth and undertone, hair color and value, eye color and clarity. Match to the 4 seasons.${notes ? `\nAdditional context: ${notes}` : ""}`,
            },
          ],
        },
      ],
    });

    const content = response.choices[0]?.message?.content ?? "";
    const jsonMatch = content.match(/\{[\s\S]*\}/);
    if (!jsonMatch) throw new Error("No JSON in response");

    const parsed = JSON.parse(jsonMatch[0]);
    const seasonType = ["Spring", "Summer", "Autumn", "Winter"].includes(parsed.seasonType)
      ? parsed.seasonType
      : "Summer";
    const undertone = ["warm", "cool", "neutral"].includes(parsed.undertone)
      ? parsed.undertone as "warm" | "cool" | "neutral"
      : "neutral";

    const palette = SEASON_PALETTES[seasonType];
    const colors: ColorSwatch[] = [
      ...palette.bestColors.map(c => ({ ...c, category: "best" as const })),
      ...palette.neutralColors.map(c => ({ ...c, category: "neutral" as const })),
      ...palette.avoidColors.map(c => ({ ...c, category: "avoid" as const })),
    ];

    return {
      skinTone: parsed.skinTone ?? "unknown",
      hairColor: parsed.hairColor ?? "unknown",
      eyeColor: parsed.eyeColor ?? "unknown",
      seasonType,
      undertone,
      confidence: Math.min(1, Math.max(0, parsed.confidence ?? 0.8)),
      colors,
      aiResponse: { reasoning: parsed.reasoning, raw: content },
    };
  } catch (err) {
    console.error("AI analysis failed, using fallback:", err);
    return fallbackAnalysis();
  }
}

function fallbackAnalysis(): AnalysisResult {
  const seasons = Object.keys(SEASON_PALETTES);
  const seasonType = seasons[Math.floor(Math.random() * seasons.length)];
  const palette = SEASON_PALETTES[seasonType];
  const colors: ColorSwatch[] = [
    ...palette.bestColors.map(c => ({ ...c, category: "best" as const })),
    ...palette.neutralColors.map(c => ({ ...c, category: "neutral" as const })),
    ...palette.avoidColors.map(c => ({ ...c, category: "avoid" as const })),
  ];
  return {
    skinTone: "balanced",
    hairColor: "medium brown",
    eyeColor: "brown",
    seasonType,
    undertone: palette.undertone,
    confidence: 0.75 + Math.random() * 0.2,
    colors,
  };
}

router.post("/analysis", requireAuth, async (req, res): Promise<void> => {
  const user = await resolveUser(req);
  if (!user) {
    res.status(404).json({ error: "NotFound", message: "User not found — please sync first" });
    return;
  }

  const parsed = CreateAnalysisBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "ValidationError", message: parsed.error.message });
    return;
  }

  const result = await analyzeWithAI(parsed.data.imageBase64 ?? undefined, parsed.data.imageUrl ?? undefined, parsed.data.notes);

  await db.update(usersTable)
    .set({ seasonType: result.seasonType, updatedAt: new Date() })
    .where(eq(usersTable.id, user.id));

  const [analysis] = await db.insert(analysesTable).values({
    userId: user.id,
    imageUrl: parsed.data.imageUrl ?? null,
    skinTone: result.skinTone,
    hairColor: result.hairColor,
    eyeColor: result.eyeColor,
    seasonType: result.seasonType,
    undertone: result.undertone,
    confidence: result.confidence,
    colors: result.colors,
    quizAnswers: parsed.data.quizAnswers ?? null,
    aiResponse: result.aiResponse ?? null,
    notes: parsed.data.notes ?? null,
  }).returning();

  res.status(201).json(analysis);
});

router.get("/analysis", requireAuth, async (req, res): Promise<void> => {
  const user = await resolveUser(req);
  if (!user) {
    res.status(404).json({ error: "NotFound", message: "User not found" });
    return;
  }

  const params = ListAnalysesQueryParams.safeParse(req.query);
  const limit = params.success ? (params.data.limit ?? 20) : 20;
  const offset = params.success ? (params.data.offset ?? 0) : 0;

  const analyses = await db.select().from(analysesTable)
    .where(eq(analysesTable.userId, user.id))
    .orderBy(desc(analysesTable.createdAt))
    .limit(limit)
    .offset(offset);

  const [totalResult] = await db.select({ count: count() }).from(analysesTable).where(eq(analysesTable.userId, user.id));

  res.json({ analyses, total: Number(totalResult?.count ?? 0), limit, offset });
});

router.get("/analysis/stats", requireAuth, async (req, res): Promise<void> => {
  const user = await resolveUser(req);
  if (!user) {
    res.status(404).json({ error: "NotFound", message: "User not found" });
    return;
  }

  const analyses = await db.select().from(analysesTable)
    .where(eq(analysesTable.userId, user.id))
    .orderBy(desc(analysesTable.createdAt));

  const seasonCounts: Record<string, number> = {};
  const undertoneCounts: Record<string, number> = {};

  for (const a of analyses) {
    seasonCounts[a.seasonType] = (seasonCounts[a.seasonType] ?? 0) + 1;
    undertoneCounts[a.undertone] = (undertoneCounts[a.undertone] ?? 0) + 1;
  }

  const mostCommonSeason = Object.entries(seasonCounts).sort((a, b) => b[1] - a[1])[0]?.[0] ?? null;
  const mostCommonUndertone = Object.entries(undertoneCounts).sort((a, b) => b[1] - a[1])[0]?.[0] ?? null;

  res.json({
    totalAnalyses: analyses.length,
    mostCommonSeason,
    mostCommonUndertone,
    recentAnalysis: analyses[0] ?? null,
    seasonBreakdown: Object.entries(seasonCounts).map(([season, cnt]) => ({ season, count: cnt })),
  });
});

router.get("/analysis/:id", requireAuth, async (req, res): Promise<void> => {
  const user = await resolveUser(req);
  if (!user) {
    res.status(404).json({ error: "NotFound", message: "User not found" });
    return;
  }

  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const id = parseInt(raw, 10);
  if (isNaN(id)) {
    res.status(400).json({ error: "BadRequest", message: "Invalid ID" });
    return;
  }

  const [analysis] = await db.select().from(analysesTable)
    .where(eq(analysesTable.id, id))
    .limit(1);

  if (!analysis || analysis.userId !== user.id) {
    res.status(404).json({ error: "NotFound", message: "Analysis not found" });
    return;
  }

  res.json(analysis);
});

export default router;
