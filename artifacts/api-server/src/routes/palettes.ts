import { Router, type IRouter } from "express";
import { db, palettesTable } from "@workspace/db";
import { eq, desc } from "drizzle-orm";
import {
  CreatePaletteBody,
  GetPaletteParams,
  DeletePaletteParams,
} from "@workspace/api-zod";
import { requireAuth, resolveUser } from "../middlewares/auth";

const router: IRouter = Router();

router.get("/palettes", requireAuth, async (req, res): Promise<void> => {
  const user = await resolveUser(req);
  if (!user) {
    res.status(404).json({ error: "NotFound", message: "User not found" });
    return;
  }

  const palettes = await db.select().from(palettesTable)
    .where(eq(palettesTable.userId, user.id))
    .orderBy(desc(palettesTable.createdAt));

  res.json({ palettes, total: palettes.length });
});

router.post("/palettes", requireAuth, async (req, res): Promise<void> => {
  const user = await resolveUser(req);
  if (!user) {
    res.status(404).json({ error: "NotFound", message: "User not found" });
    return;
  }

  const parsed = CreatePaletteBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "ValidationError", message: parsed.error.message });
    return;
  }

  const [palette] = await db.insert(palettesTable).values({
    userId: user.id,
    name: parsed.data.name,
    description: parsed.data.description ?? null,
    colors: parsed.data.colors,
    analysisId: parsed.data.analysisId ?? null,
    tags: parsed.data.tags ?? [],
    isFeatured: false,
  }).returning();

  res.status(201).json(palette);
});

router.get("/palettes/featured", async (req, res): Promise<void> => {
  const palettes = await db.select().from(palettesTable)
    .where(eq(palettesTable.isFeatured, true))
    .orderBy(desc(palettesTable.createdAt))
    .limit(12);

  res.json({ palettes, total: palettes.length });
});

router.get("/palettes/:id", requireAuth, async (req, res): Promise<void> => {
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

  const [palette] = await db.select().from(palettesTable)
    .where(eq(palettesTable.id, id))
    .limit(1);

  if (!palette || palette.userId !== user.id) {
    res.status(404).json({ error: "NotFound", message: "Palette not found" });
    return;
  }

  res.json(palette);
});

router.delete("/palettes/:id", requireAuth, async (req, res): Promise<void> => {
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

  const [palette] = await db.select().from(palettesTable)
    .where(eq(palettesTable.id, id))
    .limit(1);

  if (!palette || palette.userId !== user.id) {
    res.status(404).json({ error: "NotFound", message: "Palette not found" });
    return;
  }

  await db.delete(palettesTable).where(eq(palettesTable.id, id));

  res.json({ message: "Palette deleted successfully" });
});

export default router;
