import { pgTable, serial, text, numeric, timestamp, date } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const giderlerTable = pgTable("giderler", {
  id: serial("id").primaryKey(),
  tarih: date("tarih").notNull(),
  aciklama: text("aciklama").notNull(),
  tutar: numeric("tutar", { precision: 12, scale: 2 }).notNull(),
  kategori: text("kategori").default("genel"),
  notlar: text("notlar"),
  created_at: timestamp("created_at").defaultNow(),
});

export const insertGiderlerSchema = createInsertSchema(giderlerTable).omit({ id: true, created_at: true });
export type InsertGider = z.infer<typeof insertGiderlerSchema>;
export type Gider = typeof giderlerTable.$inferSelect;
