import { pgTable, serial, text, numeric, jsonb, timestamp, boolean, integer } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const urunlerTable = pgTable("urunler", {
  id: serial("id").primaryKey(),
  kategori: text("kategori").notNull().default("kiz_isteme"),
  tip: text("tip").notNull().default("set"),
  baslik: text("baslik").notNull(),
  alt_baslik: text("alt_baslik"),
  fiyat: numeric("fiyat", { precision: 10, scale: 2 }),
  gorseller: jsonb("gorseller").$type<string[]>().default([]),
  icerik: jsonb("icerik").$type<{ buket?: string[]; sandik?: string[]; hediye?: string[] }>().default({}),
  etiketler: jsonb("etiketler").$type<string[]>().default([]),
  on_secimler: jsonb("on_secimler").$type<Record<string, unknown>>().default({}),
  aktif: boolean("aktif").notNull().default(true),
  sira: integer("sira").notNull().default(0),
  created_at: timestamp("created_at").defaultNow(),
  updated_at: timestamp("updated_at").defaultNow(),
});

export const insertUrunSchema = createInsertSchema(urunlerTable).omit({ id: true, created_at: true, updated_at: true });
export type InsertUrun = z.infer<typeof insertUrunSchema>;
export type Urun = typeof urunlerTable.$inferSelect;
