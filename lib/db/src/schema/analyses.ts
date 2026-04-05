import { pgTable, text, serial, timestamp, integer, real, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";
import { usersTable } from "./users";

export const analysesTable = pgTable("analyses", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull().references(() => usersTable.id, { onDelete: "cascade" }),
  imageUrl: text("image_url"),
  skinTone: text("skin_tone").notNull(),
  hairColor: text("hair_color").notNull(),
  eyeColor: text("eye_color").notNull(),
  seasonType: text("season_type").notNull(),
  undertone: text("undertone").notNull(),
  confidence: real("confidence").notNull(),
  colors: jsonb("colors").notNull().$type<Array<{ hex: string; name: string; category: "best" | "neutral" | "avoid" }>>(),
  quizAnswers: jsonb("quiz_answers").$type<{
    gender?: string;
    goals?: string[];
    challenges?: string[];
    perceivedSeason?: string;
  } | null>(),
  aiResponse: jsonb("ai_response").$type<Record<string, unknown> | null>(),
  notes: text("notes"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const insertAnalysisSchema = createInsertSchema(analysesTable).omit({ id: true, createdAt: true });
export type InsertAnalysis = z.infer<typeof insertAnalysisSchema>;
export type Analysis = typeof analysesTable.$inferSelect;
