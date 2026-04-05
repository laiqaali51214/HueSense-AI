import type { Request, Response, NextFunction } from "express";
import { getAuth } from "@clerk/express";
import { db, usersTable } from "@workspace/db";
import { eq } from "drizzle-orm";

export async function requireAuth(req: Request, res: Response, next: NextFunction): Promise<void> {
  const { userId: clerkId } = getAuth(req);
  if (!clerkId) {
    res.status(401).json({ error: "Unauthorized", message: "You must be logged in" });
    return;
  }
  (req as Request & { clerkId: string }).clerkId = clerkId;
  next();
}

export async function requireAdmin(req: Request, res: Response, next: NextFunction): Promise<void> {
  const { userId: clerkId } = getAuth(req);
  if (!clerkId) {
    res.status(401).json({ error: "Unauthorized", message: "You must be logged in" });
    return;
  }

  const [user] = await db.select().from(usersTable).where(eq(usersTable.clerkId, clerkId)).limit(1);
  if (!user || user.role !== "admin") {
    res.status(403).json({ error: "Forbidden", message: "Admin access required" });
    return;
  }
  next();
}

export async function resolveUser(req: Request): Promise<typeof usersTable.$inferSelect | null> {
  const clerkId = (req as Request & { clerkId?: string }).clerkId;
  if (!clerkId) return null;
  const [user] = await db.select().from(usersTable).where(eq(usersTable.clerkId, clerkId)).limit(1);
  return user ?? null;
}

export async function getOrCreateUser(clerkId: string, email: string, name: string): Promise<typeof usersTable.$inferSelect> {
  const [existing] = await db.select().from(usersTable).where(eq(usersTable.clerkId, clerkId)).limit(1);
  if (existing) return existing;

  const [created] = await db.insert(usersTable).values({
    clerkId,
    email,
    name,
    role: "user",
  }).returning();

  return created;
}
