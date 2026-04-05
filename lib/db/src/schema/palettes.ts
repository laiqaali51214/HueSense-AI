import { pgTable, text, serial, timestamp, integer, jsonb, boolean } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";
import { usersTable } from "./users";
import { analysesTable } from "./analyses";

export const palettesTable = pgTable("palettes", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull().references(() => usersTable.id, { onDelete: "cascade" }),
  name: text("name").notNull(),
  description: text("description"),
  colors: jsonb("colors").notNull().$type<Array<{ hex: string; name: string; category: "best" | "neutral" | "avoid" }>>(),
  analysisId: integer("analysis_id").references(() => analysesTable.id, { onDelete: "set null" }),
  tags: jsonb("tags").notNull().default([]).$type<string[]>(),
  isFeatured: boolean("is_featured").notNull().default(false),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const insertPaletteSchema = createInsertSchema(palettesTable).omit({ id: true, createdAt: true });
export type InsertPalette = z.infer<typeof insertPaletteSchema>;
export type Palette = typeof palettesTable.$inferSelect;
