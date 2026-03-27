import { pgTable, text, boolean, timestamp } from "drizzle-orm/pg-core";

export const musterilerProfilTable = pgTable("musteriler_profil", {
  tel: text("tel").primaryKey(),
  vip: boolean("vip").default(false).notNull(),
  notlar: text("notlar").default(""),
  etiket: text("etiket").default(""),
  updated_at: timestamp("updated_at", { withTimezone: true }).defaultNow(),
});
