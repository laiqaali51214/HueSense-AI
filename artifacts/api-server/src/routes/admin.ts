import { Router, type IRouter } from "express";
import { db, usersTable, analysesTable, palettesTable } from "@workspace/db";
import { eq, count, gte, desc } from "drizzle-orm";
import { ListAdminUsersQueryParams } from "@workspace/api-zod";
import { requireAuth } from "../middlewares/auth";
import { requireAdmin } from "../middlewares/auth";

const router: IRouter = Router();

router.get("/admin/stats", requireAuth, requireAdmin, async (req, res): Promise<void> => {
  const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);

  const [totalUsersResult] = await db.select({ count: count() }).from(usersTable);
  const [totalAnalysesResult] = await db.select({ count: count() }).from(analysesTable);
  const [totalPalettesResult] = await db.select({ count: count() }).from(palettesTable);
  const [recentUsersResult] = await db.select({ count: count() }).from(usersTable).where(gte(usersTable.createdAt, sevenDaysAgo));
  const [recentAnalysesResult] = await db.select({ count: count() }).from(analysesTable).where(gte(analysesTable.createdAt, sevenDaysAgo));

  const allAnalyses = await db.select({ seasonType: analysesTable.seasonType, undertone: analysesTable.undertone }).from(analysesTable);

  const seasonCounts: Record<string, number> = {};
  const undertoneCounts: Record<string, number> = {};

  for (const a of allAnalyses) {
    seasonCounts[a.seasonType] = (seasonCounts[a.seasonType] ?? 0) + 1;
    undertoneCounts[a.undertone] = (undertoneCounts[a.undertone] ?? 0) + 1;
  }

  res.json({
    totalUsers: Number(totalUsersResult?.count ?? 0),
    totalAnalyses: Number(totalAnalysesResult?.count ?? 0),
    totalPalettes: Number(totalPalettesResult?.count ?? 0),
    recentUsers: Number(recentUsersResult?.count ?? 0),
    recentAnalyses: Number(recentAnalysesResult?.count ?? 0),
    seasonBreakdown: Object.entries(seasonCounts).map(([season, count]) => ({ season, count })),
    undertoneBreakdown: Object.entries(undertoneCounts).map(([undertone, count]) => ({ undertone, count })),
  });
});

router.get("/admin/users", requireAuth, requireAdmin, async (req, res): Promise<void> => {
  const params = ListAdminUsersQueryParams.safeParse(req.query);
  const limit = params.success ? (params.data.limit ?? 50) : 50;
  const offset = params.success ? (params.data.offset ?? 0) : 0;

  const users = await db.select().from(usersTable)
    .orderBy(desc(usersTable.createdAt))
    .limit(limit)
    .offset(offset);

  const [totalResult] = await db.select({ count: count() }).from(usersTable);

  const usersWithCounts = await Promise.all(users.map(async (user) => {
    const [analysesCount] = await db.select({ count: count() }).from(analysesTable).where(eq(analysesTable.userId, user.id));
    const [palettesCount] = await db.select({ count: count() }).from(palettesTable).where(eq(palettesTable.userId, user.id));
    return {
      id: user.id,
      email: user.email,
      name: user.name,
      role: user.role,
      totalAnalyses: Number(analysesCount?.count ?? 0),
      totalPalettes: Number(palettesCount?.count ?? 0),
      createdAt: user.createdAt,
    };
  }));

  res.json({ users: usersWithCounts, total: Number(totalResult?.count ?? 0), limit, offset });
});

export default router;
