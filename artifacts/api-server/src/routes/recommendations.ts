import { Router, type IRouter } from "express";
import { db, recommendationsTable, analysesTable, usersTable } from "@workspace/db";
import { eq, desc } from "drizzle-orm";
import { ListRecommendationsQueryParams } from "@workspace/api-zod";
import { requireAuth, resolveUser } from "../middlewares/auth";

const router: IRouter = Router();

router.get("/recommendations", requireAuth, async (req, res): Promise<void> => {
  const user = await resolveUser(req);
  if (!user) {
    res.status(404).json({ error: "NotFound", message: "User not found" });
    return;
  }

  const params = ListRecommendationsQueryParams.safeParse(req.query);
  const category = params.success ? (params.data.category ?? "all") : "all";

  const allRecs = await db.select().from(recommendationsTable);

  const recentAnalysis = await db.select().from(analysesTable)
    .where(eq(analysesTable.userId, user.id))
    .orderBy(desc(analysesTable.createdAt))
    .limit(1);

  let filtered = allRecs;

  if (recentAnalysis.length > 0) {
    const seasonType = recentAnalysis[0].seasonType;
    filtered = allRecs.filter(r => r.seasonType === seasonType || r.seasonType === "all");
  }

  if (category !== "all") {
    filtered = filtered.filter(r => r.category === category);
  }

  res.json({ recommendations: filtered, category });
});

router.get("/recommendations/summary", requireAuth, async (req, res): Promise<void> => {
  const user = await resolveUser(req);
  if (!user) {
    res.status(404).json({ error: "NotFound", message: "User not found" });
    return;
  }

  const recentAnalysis = await db.select().from(analysesTable)
    .where(eq(analysesTable.userId, user.id))
    .orderBy(desc(analysesTable.createdAt))
    .limit(1);

  const allRecs = await db.select().from(recommendationsTable);

  if (!recentAnalysis.length) {
    res.json({
      seasonType: user.seasonType ?? null,
      undertone: null,
      keyColors: [],
      avoidColors: [],
      stylePersonality: null,
      topTip: "Upload a photo to get your personalized color analysis and recommendations.",
      totalRecommendations: allRecs.length,
    });
    return;
  }

  const analysis = recentAnalysis[0];
  const bestColors = analysis.colors.filter(c => c.category === "best").map(c => c.hex);
  const avoidColors = analysis.colors.filter(c => c.category === "avoid").map(c => c.hex);

  const seasonPersonalities: Record<string, string> = {
    Spring: "Fresh, vibrant, and energetic",
    Summer: "Soft, elegant, and refined",
    Autumn: "Warm, earthy, and rich",
    Winter: "Bold, dramatic, and striking",
  };

  const seasonTips: Record<string, string> = {
    Spring: "Wear warm, bright colors that mirror the energy of spring blooms.",
    Summer: "Opt for muted, cool tones that complement your natural softness.",
    Autumn: "Embrace rich earth tones — terracotta, forest green, and deep gold.",
    Winter: "Go bold with high contrast — black, white, and jewel tones are your power palette.",
  };

  const relevantRecs = allRecs.filter(r => r.seasonType === analysis.seasonType || r.seasonType === "all");

  res.json({
    seasonType: analysis.seasonType,
    undertone: analysis.undertone,
    keyColors: bestColors,
    avoidColors,
    stylePersonality: seasonPersonalities[analysis.seasonType] ?? null,
    topTip: seasonTips[analysis.seasonType] ?? null,
    totalRecommendations: relevantRecs.length,
  });
});

export default router;
