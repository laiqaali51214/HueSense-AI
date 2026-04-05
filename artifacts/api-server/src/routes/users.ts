import { Router, type IRouter } from "express";
import { db, usersTable, analysesTable, palettesTable } from "@workspace/db";
import { eq, count } from "drizzle-orm";
import { getAuth, clerkClient } from "@clerk/express";
import { UpdateUserProfileBody } from "@workspace/api-zod";
import { requireAuth, resolveUser, getOrCreateUser } from "../middlewares/auth";

const router: IRouter = Router();

function buildUserProfile(user: typeof usersTable.$inferSelect, analysesCount: number, palettesCount: number) {
  return {
    id: user.id,
    clerkId: user.clerkId ?? null,
    email: user.email,
    name: user.name,
    role: user.role,
    gender: user.gender ?? null,
    skinTone: user.skinTone ?? null,
    hairColor: user.hairColor ?? null,
    eyeColor: user.eyeColor ?? null,
    seasonType: user.seasonType ?? null,
    totalAnalyses: analysesCount,
    totalPalettes: palettesCount,
    createdAt: user.createdAt,
  };
}

router.post("/users/sync", requireAuth, async (req, res): Promise<void> => {
  const { userId: clerkId } = getAuth(req);
  if (!clerkId) {
    res.status(401).json({ error: "Unauthorized", message: "Not authenticated" });
    return;
  }

  let email = "unknown@example.com";
  let name = "User";

  try {
    const clerk = await clerkClient();
    const clerkUser = await clerk.users.getUser(clerkId);
    email = clerkUser.emailAddresses[0]?.emailAddress ?? email;
    const firstName = clerkUser.firstName ?? "";
    const lastName = clerkUser.lastName ?? "";
    name = [firstName, lastName].filter(Boolean).join(" ") || clerkUser.username || email.split("@")[0];
  } catch {
    // Fallback to header-based info if Clerk API unavailable
  }

  const user = await getOrCreateUser(clerkId, email, name);

  const [analysesCount] = await db.select({ count: count() }).from(analysesTable).where(eq(analysesTable.userId, user.id));
  const [palettesCount] = await db.select({ count: count() }).from(palettesTable).where(eq(palettesTable.userId, user.id));

  res.json(buildUserProfile(user, Number(analysesCount?.count ?? 0), Number(palettesCount?.count ?? 0)));
});

router.get("/users/profile", requireAuth, async (req, res): Promise<void> => {
  const user = await resolveUser(req);
  if (!user) {
    res.status(404).json({ error: "NotFound", message: "User not found — please sync first" });
    return;
  }

  const [analysesCount] = await db.select({ count: count() }).from(analysesTable).where(eq(analysesTable.userId, user.id));
  const [palettesCount] = await db.select({ count: count() }).from(palettesTable).where(eq(palettesTable.userId, user.id));

  res.json(buildUserProfile(user, Number(analysesCount?.count ?? 0), Number(palettesCount?.count ?? 0)));
});

router.put("/users/profile", requireAuth, async (req, res): Promise<void> => {
  const user = await resolveUser(req);
  if (!user) {
    res.status(404).json({ error: "NotFound", message: "User not found — please sync first" });
    return;
  }

  const parsed = UpdateUserProfileBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "ValidationError", message: parsed.error.message });
    return;
  }

  const updateData: Record<string, unknown> = {};
  if (parsed.data.name !== undefined) updateData.name = parsed.data.name;
  if (parsed.data.gender !== undefined) updateData.gender = parsed.data.gender;
  if (parsed.data.skinTone !== undefined) updateData.skinTone = parsed.data.skinTone;
  if (parsed.data.hairColor !== undefined) updateData.hairColor = parsed.data.hairColor;
  if (parsed.data.eyeColor !== undefined) updateData.eyeColor = parsed.data.eyeColor;

  const [updated] = await db.update(usersTable)
    .set({ ...updateData, updatedAt: new Date() })
    .where(eq(usersTable.id, user.id))
    .returning();

  if (!updated) {
    res.status(404).json({ error: "NotFound", message: "User not found" });
    return;
  }

  const [analysesCount] = await db.select({ count: count() }).from(analysesTable).where(eq(analysesTable.userId, user.id));
  const [palettesCount] = await db.select({ count: count() }).from(palettesTable).where(eq(palettesTable.userId, user.id));

  res.json(buildUserProfile(updated, Number(analysesCount?.count ?? 0), Number(palettesCount?.count ?? 0)));
});

export default router;
