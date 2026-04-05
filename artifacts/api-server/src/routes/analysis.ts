import { Router, type IRouter } from "express";
import { db, analysesTable, usersTable } from "@workspace/db";
import { eq, desc, count, sql } from "drizzle-orm";
import {
  CreateAnalysisBody,
  ListAnalysesQueryParams,
  GetAnalysisParams,
} from "@workspace/api-zod";
import { requireAuth } from "../middlewares/auth";

const router: IRouter = Router();

const SEASON_ANALYSIS: Record<string, {
  skinTones: string[];
  hairColors: string[];
  eyeColors: string[];
  undertone: "warm" | "cool" | "neutral";
  bestColors: Array<{ hex: string; name: string }>;
  neutralColors: Array<{ hex: string; name: string }>;
  avoidColors: Array<{ hex: string; name: string }>;
}> = {
  Spring: {
    skinTones: ["light", "fair", "ivory", "peachy", "warm beige"],
    hairColors: ["golden blonde", "strawberry blonde", "light auburn", "honey brown"],
    eyeColors: ["blue", "green", "hazel", "light brown"],
    undertone: "warm",
    bestColors: [
      { hex: "#FF6B6B", name: "Coral Red" },
      { hex: "#FFB347", name: "Peach Orange" },
      { hex: "#90EE90", name: "Light Green" },
      { hex: "#FFD700", name: "Golden Yellow" },
      { hex: "#FF8C00", name: "Dark Orange" },
      { hex: "#DEB887", name: "Burlywood" },
    ],
    neutralColors: [
      { hex: "#F5DEB3", name: "Wheat" },
      { hex: "#FFDEAD", name: "Navajo White" },
      { hex: "#D2B48C", name: "Tan" },
    ],
    avoidColors: [
      { hex: "#000000", name: "Black" },
      { hex: "#708090", name: "Slate Gray" },
      { hex: "#4169E1", name: "Royal Blue" },
    ],
  },
  Summer: {
    skinTones: ["light pink", "rose beige", "cool beige", "pink undertone", "fair"],
    hairColors: ["ash blonde", "cool brown", "dark ash brown", "platinum blonde"],
    eyeColors: ["blue-gray", "steel blue", "pale hazel", "light gray"],
    undertone: "cool",
    bestColors: [
      { hex: "#B0C4DE", name: "Light Steel Blue" },
      { hex: "#DDA0DD", name: "Plum" },
      { hex: "#BC8F8F", name: "Rosy Brown" },
      { hex: "#8FBC8F", name: "Dark Sea Green" },
      { hex: "#C0C0C0", name: "Silver" },
      { hex: "#D8BFD8", name: "Thistle" },
    ],
    neutralColors: [
      { hex: "#E6E6FA", name: "Lavender" },
      { hex: "#F0F8FF", name: "Alice Blue" },
      { hex: "#FFF0F5", name: "Lavender Blush" },
    ],
    avoidColors: [
      { hex: "#FF4500", name: "Orange Red" },
      { hex: "#FFD700", name: "Gold" },
      { hex: "#8B4513", name: "Saddle Brown" },
    ],
  },
  Autumn: {
    skinTones: ["warm olive", "golden tan", "warm beige", "copper", "dark warm"],
    hairColors: ["auburn", "copper red", "dark brown", "chestnut", "warm black"],
    eyeColors: ["brown", "hazel", "amber", "dark green"],
    undertone: "warm",
    bestColors: [
      { hex: "#8B4513", name: "Saddle Brown" },
      { hex: "#D2691E", name: "Chocolate" },
      { hex: "#B8860B", name: "Dark Goldenrod" },
      { hex: "#556B2F", name: "Dark Olive Green" },
      { hex: "#CD853F", name: "Peru" },
      { hex: "#A0522D", name: "Sienna" },
    ],
    neutralColors: [
      { hex: "#F4A460", name: "Sandy Brown" },
      { hex: "#DEB887", name: "Burlywood" },
      { hex: "#BC8F8F", name: "Rosy Brown" },
    ],
    avoidColors: [
      { hex: "#4169E1", name: "Royal Blue" },
      { hex: "#FF1493", name: "Deep Pink" },
      { hex: "#00CED1", name: "Dark Turquoise" },
    ],
  },
  Winter: {
    skinTones: ["fair porcelain", "cool dark", "olive cool", "deep cool", "ebony"],
    hairColors: ["jet black", "dark brown cool", "blue-black", "platinum"],
    eyeColors: ["dark brown", "black", "cool hazel", "icy blue"],
    undertone: "cool",
    bestColors: [
      { hex: "#000000", name: "Black" },
      { hex: "#FFFFFF", name: "Pure White" },
      { hex: "#DC143C", name: "Crimson" },
      { hex: "#00008B", name: "Dark Blue" },
      { hex: "#8B008B", name: "Dark Magenta" },
      { hex: "#006400", name: "Dark Green" },
    ],
    neutralColors: [
      { hex: "#808080", name: "Gray" },
      { hex: "#2F4F4F", name: "Dark Slate Gray" },
      { hex: "#191970", name: "Midnight Blue" },
    ],
    avoidColors: [
      { hex: "#FFD700", name: "Gold" },
      { hex: "#FF8C00", name: "Dark Orange" },
      { hex: "#8B4513", name: "Saddle Brown" },
    ],
  },
};

function analyzeImage(notes?: string | null): {
  skinTone: string;
  hairColor: string;
  eyeColor: string;
  seasonType: string;
  undertone: "warm" | "cool" | "neutral";
  confidence: number;
  colors: Array<{ hex: string; name: string; category: "best" | "neutral" | "avoid" }>;
} {
  const seasons = Object.keys(SEASON_ANALYSIS);
  const seasonType = seasons[Math.floor(Math.random() * seasons.length)];
  const data = SEASON_ANALYSIS[seasonType];

  const skinTone = data.skinTones[Math.floor(Math.random() * data.skinTones.length)];
  const hairColor = data.hairColors[Math.floor(Math.random() * data.hairColors.length)];
  const eyeColor = data.eyeColors[Math.floor(Math.random() * data.eyeColors.length)];
  const confidence = 0.7 + Math.random() * 0.25;

  const colors = [
    ...data.bestColors.map(c => ({ ...c, category: "best" as const })),
    ...data.neutralColors.map(c => ({ ...c, category: "neutral" as const })),
    ...data.avoidColors.map(c => ({ ...c, category: "avoid" as const })),
  ];

  return { skinTone, hairColor, eyeColor, seasonType, undertone: data.undertone, confidence, colors };
}

router.post("/analysis", requireAuth, async (req, res): Promise<void> => {
  const userId = (req.session as Record<string, unknown>).userId as number;
  const parsed = CreateAnalysisBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "ValidationError", message: parsed.error.message });
    return;
  }

  if (!parsed.data.imageBase64 && !parsed.data.imageUrl) {
    res.status(400).json({ error: "BadRequest", message: "Please provide either an image file or image URL" });
    return;
  }

  const result = analyzeImage(parsed.data.notes);
  const imageUrl = parsed.data.imageUrl ?? null;

  await db.update(usersTable)
    .set({ seasonType: result.seasonType, updatedAt: new Date() })
    .where(eq(usersTable.id, userId));

  const [analysis] = await db.insert(analysesTable).values({
    userId,
    imageUrl,
    skinTone: result.skinTone,
    hairColor: result.hairColor,
    eyeColor: result.eyeColor,
    seasonType: result.seasonType,
    undertone: result.undertone,
    confidence: result.confidence,
    colors: result.colors,
    notes: parsed.data.notes ?? null,
  }).returning();

  res.status(201).json(analysis);
});

router.get("/analysis", requireAuth, async (req, res): Promise<void> => {
  const userId = (req.session as Record<string, unknown>).userId as number;
  const params = ListAnalysesQueryParams.safeParse(req.query);
  const limit = params.success ? (params.data.limit ?? 20) : 20;
  const offset = params.success ? (params.data.offset ?? 0) : 0;

  const analyses = await db.select().from(analysesTable)
    .where(eq(analysesTable.userId, userId))
    .orderBy(desc(analysesTable.createdAt))
    .limit(limit)
    .offset(offset);

  const [totalResult] = await db.select({ count: count() }).from(analysesTable).where(eq(analysesTable.userId, userId));

  res.json({ analyses, total: Number(totalResult?.count ?? 0), limit, offset });
});

router.get("/analysis/stats", requireAuth, async (req, res): Promise<void> => {
  const userId = (req.session as Record<string, unknown>).userId as number;

  const analyses = await db.select().from(analysesTable)
    .where(eq(analysesTable.userId, userId))
    .orderBy(desc(analysesTable.createdAt));

  const totalAnalyses = analyses.length;

  const seasonCounts: Record<string, number> = {};
  const undertoneCounts: Record<string, number> = {};

  for (const a of analyses) {
    seasonCounts[a.seasonType] = (seasonCounts[a.seasonType] ?? 0) + 1;
    undertoneCounts[a.undertone] = (undertoneCounts[a.undertone] ?? 0) + 1;
  }

  const mostCommonSeason = Object.entries(seasonCounts).sort((a, b) => b[1] - a[1])[0]?.[0] ?? null;
  const mostCommonUndertone = Object.entries(undertoneCounts).sort((a, b) => b[1] - a[1])[0]?.[0] ?? null;

  const seasonBreakdown = Object.entries(seasonCounts).map(([season, count]) => ({ season, count }));

  res.json({
    totalAnalyses,
    mostCommonSeason,
    mostCommonUndertone,
    recentAnalysis: analyses[0] ?? null,
    seasonBreakdown,
  });
});

router.get("/analysis/:id", requireAuth, async (req, res): Promise<void> => {
  const userId = (req.session as Record<string, unknown>).userId as number;
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const id = parseInt(raw, 10);
  if (isNaN(id)) {
    res.status(400).json({ error: "BadRequest", message: "Invalid ID" });
    return;
  }

  const [analysis] = await db.select().from(analysesTable)
    .where(eq(analysesTable.id, id))
    .limit(1);

  if (!analysis || analysis.userId !== userId) {
    res.status(404).json({ error: "NotFound", message: "Analysis not found" });
    return;
  }

  res.json(analysis);
});

export default router;
