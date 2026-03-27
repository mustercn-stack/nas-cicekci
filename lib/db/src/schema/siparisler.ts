import { pgTable, serial, text, numeric, jsonb, timestamp, boolean } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const siparislerTable = pgTable("siparisler", {
  id: serial("id").primaryKey(),
  musteri_adi: text("musteri_adi").notNull(),
  musteri_tel: text("musteri_tel").notNull(),
  musteri_adres: text("musteri_adres"),
  etkinlik_turu: text("etkinlik_turu").notNull().default("diger"),
  durum: text("durum").notNull().default("onay"),
  detaylar: jsonb("detaylar").$type<Record<string, unknown>>().default({}),
  adimlar: jsonb("adimlar").$type<Record<string, unknown>>().default({}),
  pleksi_durum: text("pleksi_durum").default("bekle"),
  kapora: numeric("kapora", { precision: 10, scale: 2 }),
  toplam_fiyat: numeric("toplam_fiyat", { precision: 10, scale: 2 }),
  fotograflar: jsonb("fotograflar").$type<string[]>().default([]),
  teslimat_tarihi: text("teslimat_tarihi"),
  notlar: text("notlar"),
  created_at: timestamp("created_at").defaultNow(),
  updated_at: timestamp("updated_at").defaultNow(),
});

export const insertSiparisSchema = createInsertSchema(siparislerTable).omit({ id: true, created_at: true, updated_at: true });
export type InsertSiparis = z.infer<typeof insertSiparisSchema>;
export type Siparis = typeof siparislerTable.$inferSelect;
