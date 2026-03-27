import { pgTable, serial, text, numeric, jsonb, timestamp, boolean, integer } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const vitrinBlokTable = pgTable("vitrin_bloklar", {
  id: serial("id").primaryKey(),
  blok_tipi: text("blok_tipi").notNull(),
  ad: text("ad"),
  baslik: text("baslik"),
  aciklama: text("aciklama"),
  gorsel_url: text("gorsel_url"),
  renk_hex: text("renk_hex"),
  fiyat: numeric("fiyat", { precision: 10, scale: 2 }),
  fiyat_etiketi: text("fiyat_etiketi"),
  detaylar: jsonb("detaylar").$type<Record<string, unknown>>().default({}),
  aktif: boolean("aktif").notNull().default(true),
  sira: integer("sira").notNull().default(0),
  created_at: timestamp("created_at").defaultNow(),
});

export const insertVitrinBlokSchema = createInsertSchema(vitrinBlokTable).omit({ id: true, created_at: true });
export type InsertVitrinBlok = z.infer<typeof insertVitrinBlokSchema>;
export type VitrinBlok = typeof vitrinBlokTable.$inferSelect;
