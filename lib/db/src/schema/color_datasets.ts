import { pgTable, text, serial, boolean } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const colorDatasetsTable = pgTable("color_datasets", {
  id: serial("id").primaryKey(),
  seasonType: text("season_type").notNull(),
  colorName: text("color_name").notNull(),
  hexValue: text("hex_value").notNull(),
  category: text("category").notNull(),
  isRecommended: boolean("is_recommended").notNull().default(true),
});

export const insertColorDatasetSchema = createInsertSchema(colorDatasetsTable).omit({ id: true });
export type InsertColorDataset = z.infer<typeof insertColorDatasetSchema>;
export type ColorDataset = typeof colorDatasetsTable.$inferSelect;
