import { pgTable, serial, text, numeric } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const ayarlarTable = pgTable("ayarlar", {
  id: serial("id").primaryKey(),
  isletme_adi: text("isletme_adi"),
  isletme_aciklama: text("isletme_aciklama"),
  iban: text("iban"),
  iban2: text("iban2"),
  iban_sahibi: text("iban_sahibi"),
  kapora_orani: numeric("kapora_orani", { precision: 5, scale: 2 }).default("30"),
  anne_fiyat: numeric("anne_fiyat", { precision: 10, scale: 2 }).default("0"),
  kahve_fiyat: numeric("kahve_fiyat", { precision: 10, scale: 2 }).default("0"),
  pleksi_fiyat: numeric("pleksi_fiyat", { precision: 10, scale: 2 }).default("0"),
  cikolata_fiyat: numeric("cikolata_fiyat", { precision: 10, scale: 2 }).default("0"),
  min_siparis_tutari: numeric("min_siparis_tutari", { precision: 10, scale: 2 }).default("0"),
  pleksici_tel: text("pleksici_tel"),
  admin_pin: text("admin_pin").default("1234"),
  whatsapp_tel: text("whatsapp_tel"),
  ortaklar: text("ortaklar"),
});

export const insertAyarlarSchema = createInsertSchema(ayarlarTable).omit({ id: true });
export type InsertAyarlar = z.infer<typeof insertAyarlarSchema>;
export type Ayarlar = typeof ayarlarTable.$inferSelect;
