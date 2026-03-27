import { Router, type IRouter } from "express";
import { db } from "@workspace/db";
import { maliyetlerTable } from "@workspace/db/schema";
import { eq } from "drizzle-orm";

const router: IRouter = Router();

const DEFAULT_MALIYETLER = [
  { bilesen_key: "standart_sandik", bilesen_adi: "Standart Sandık", birim_fiyat: "0" },
  { bilesen_key: "ozel_sandik", bilesen_adi: "Özel Sandık", birim_fiyat: "0" },
  { bilesen_key: "cicek", bilesen_adi: "Çiçek (adet)", birim_fiyat: "0" },
  { bilesen_key: "tekli_buket", bilesen_adi: "Tekli Buket", birim_fiyat: "0" },
  { bilesen_key: "kahve_cicegi", bilesen_adi: "Kahve Çiçeği (adet)", birim_fiyat: "0" },
  { bilesen_key: "anne_cicegi", bilesen_adi: "Anne Çiçeği (adet)", birim_fiyat: "0" },
  { bilesen_key: "cikolata", bilesen_adi: "Çikolata (adet)", birim_fiyat: "0" },
  { bilesen_key: "draje", bilesen_adi: "Draje (adet)", birim_fiyat: "0" },
  { bilesen_key: "ambalaj_kagidi", bilesen_adi: "Ambalaj Kağıdı", birim_fiyat: "0" },
  { bilesen_key: "susleme", bilesen_adi: "Süsleme", birim_fiyat: "0" },
  { bilesen_key: "kurdele", bilesen_adi: "Kurdele", birim_fiyat: "0" },
  { bilesen_key: "pleksi", bilesen_adi: "Pleksi (adet)", birim_fiyat: "0" },
];

router.get("/maliyetler", async (req, res) => {
  try {
    let rows = await db.select().from(maliyetlerTable);
    if (rows.length === 0) {
      await db.insert(maliyetlerTable).values(DEFAULT_MALIYETLER);
      rows = await db.select().from(maliyetlerTable);
    }
    res.json(rows);
  } catch (err) {
    req.log.error({ err }, "Maliyetler alınamadı");
    res.status(500).json({ error: "Maliyetler alınamadı" });
  }
});

router.put("/maliyetler", async (req, res) => {
  try {
    const updates: Array<{ bilesen_key: string; birim_fiyat: string }> = req.body;
    if (!Array.isArray(updates)) {
      return res.status(400).json({ error: "Array bekleniyor" });
    }
    for (const u of updates) {
      await db
        .update(maliyetlerTable)
        .set({ birim_fiyat: String(u.birim_fiyat), updated_at: new Date() })
        .where(eq(maliyetlerTable.bilesen_key, u.bilesen_key));
    }
    const rows = await db.select().from(maliyetlerTable);
    res.json(rows);
  } catch (err) {
    req.log.error({ err }, "Maliyetler güncellenemedi");
    res.status(500).json({ error: "Maliyetler güncellenemedi" });
  }
});

export default router;
