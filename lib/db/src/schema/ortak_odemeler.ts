import { pgTable, serial, integer, text, numeric, date, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const ortakOdemelerTable = pgTable("ortak_odemeler", {
  id: serial("id").primaryKey(),
  ortak_no: integer("ortak_no").notNull().default(2),
  tutar: numeric("tutar", { precision: 12, scale: 2 }).notNull(),
  aciklama: text("aciklama"),
  tarih: date("tarih").notNull(),
  created_at: timestamp("created_at").defaultNow(),
});

export const insertOrtakOdemelerSchema = createInsertSchema(ortakOdemelerTable).omit({ id: true, created_at: true });
export type InsertOrtakOdeme = z.infer<typeof insertOrtakOdemelerSchema>;
export type OrtakOdeme = typeof ortakOdemelerTable.$inferSelect;
