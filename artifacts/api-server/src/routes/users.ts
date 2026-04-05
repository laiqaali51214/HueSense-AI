import { Router, type IRouter } from "express";
import { db, usersTable, analysesTable, palettesTable } from "@workspace/db";
import { eq, count } from "drizzle-orm";
import { UpdateUserProfileBody } from "@workspace/api-zod";
import { requireAuth } from "../middlewares/auth";

const router: IRouter = Router();

router.get("/users/profile", requireAuth, async (req, res): Promise<void> => {
  const userId = (req.session as Record<string, unknown>).userId as number;
  const [user] = await db.select().from(usersTable).where(eq(usersTable.id, userId)).limit(1);
  if (!user) {
    res.status(404).json({ error: "NotFound", message: "User not found" });
    return;
  }

  const [analysesCount] = await db.select({ count: count() }).from(analysesTable).where(eq(analysesTable.userId, userId));
  const [palettesCount] = await db.select({ count: count() }).from(palettesTable).where(eq(palettesTable.userId, userId));

  res.json({
    id: user.id,
    email: user.email,
    name: user.name,
    role: user.role,
    skinTone: user.skinTone ?? null,
    hairColor: user.hairColor ?? null,
    eyeColor: user.eyeColor ?? null,
    seasonType: user.seasonType ?? null,
    totalAnalyses: Number(analysesCount?.count ?? 0),
    totalPalettes: Number(palettesCount?.count ?? 0),
    createdAt: user.createdAt,
  });
});

router.put("/users/profile", requireAuth, async (req, res): Promise<void> => {
  const userId = (req.session as Record<string, unknown>).userId as number;
  const parsed = UpdateUserProfileBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "ValidationError", message: parsed.error.message });
    return;
  }

  const updateData: Record<string, unknown> = {};
  if (parsed.data.name !== undefined) updateData.name = parsed.data.name;
  if (parsed.data.skinTone !== undefined) updateData.skinTone = parsed.data.skinTone;
  if (parsed.data.hairColor !== undefined) updateData.hairColor = parsed.data.hairColor;
  if (parsed.data.eyeColor !== undefined) updateData.eyeColor = parsed.data.eyeColor;

  const [user] = await db.update(usersTable)
    .set({ ...updateData, updatedAt: new Date() })
    .where(eq(usersTable.id, userId))
    .returning();

  if (!user) {
    res.status(404).json({ error: "NotFound", message: "User not found" });
    return;
  }

  const [analysesCount] = await db.select({ count: count() }).from(analysesTable).where(eq(analysesTable.userId, userId));
  const [palettesCount] = await db.select({ count: count() }).from(palettesTable).where(eq(palettesTable.userId, userId));

  res.json({
    id: user.id,
    email: user.email,
    name: user.name,
    role: user.role,
    skinTone: user.skinTone ?? null,
    hairColor: user.hairColor ?? null,
    eyeColor: user.eyeColor ?? null,
    seasonType: user.seasonType ?? null,
    totalAnalyses: Number(analysesCount?.count ?? 0),
    totalPalettes: Number(palettesCount?.count ?? 0),
    createdAt: user.createdAt,
  });
});

export default router;
