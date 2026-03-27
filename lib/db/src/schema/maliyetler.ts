import { pgTable, serial, text, numeric, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const maliyetlerTable = pgTable("maliyetler", {
  id: serial("id").primaryKey(),
  bilesen_key: text("bilesen_key").notNull().unique(),
  bilesen_adi: text("bilesen_adi").notNull(),
  birim_fiyat: numeric("birim_fiyat", { precision: 10, scale: 2 }).notNull().default("0"),
  updated_at: timestamp("updated_at").defaultNow(),
});

export const insertMaliyetlerSchema = createInsertSchema(maliyetlerTable).omit({ id: true, updated_at: true });
export type InsertMaliyet = z.infer<typeof insertMaliyetlerSchema>;
export type Maliyet = typeof maliyetlerTable.$inferSelect;
