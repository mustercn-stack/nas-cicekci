import { Router, type IRouter } from "express";
import { db } from "@workspace/db";
import { vitrinBlokTable } from "@workspace/db/schema";
import { eq, asc } from "drizzle-orm";

const router: IRouter = Router();

router.get("/vitrin", async (req, res) => {
  try {
    const { blok_tipi } = req.query as Record<string, string>;
    let bloklar;
    if (blok_tipi) {
      bloklar = await db.select().from(vitrinBlokTable).where(eq(vitrinBlokTable.blok_tipi, blok_tipi)).orderBy(asc(vitrinBlokTable.sira));
    } else {
      bloklar = await db.select().from(vitrinBlokTable).orderBy(asc(vitrinBlokTable.sira));
    }
    res.json(bloklar);
  } catch (err) {
    req.log.error({ err }, "Vitrin blokları alınamadı");
    res.status(500).json({ error: "Vitrin blokları alınamadı" });
  }
});

router.post("/vitrin", async (req, res) => {
  try {
    const data = req.body;
    const [blok] = await db.insert(vitrinBlokTable).values({
      blok_tipi: data.blok_tipi,
      ad: data.ad,
      baslik: data.baslik,
      aciklama: data.aciklama,
      gorsel_url: data.gorsel_url,
      renk_hex: data.renk_hex,
      fiyat: data.fiyat != null ? String(data.fiyat) : undefined,
      fiyat_etiketi: data.fiyat_etiketi,
      detaylar: data.detaylar || {},
      aktif: data.aktif ?? true,
      sira: data.sira ?? 0,
    }).returning();
    res.status(201).json(blok);
  } catch (err) {
    req.log.error({ err }, "Vitrin bloğu oluşturulamadı");
    res.status(500).json({ error: "Vitrin bloğu oluşturulamadı" });
  }
});

router.get("/vitrin/:id", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const [blok] = await db.select().from(vitrinBlokTable).where(eq(vitrinBlokTable.id, id));
    if (!blok) return res.status(404).json({ error: "Bulunamadı" });
    res.json(blok);
  } catch (err) {
    req.log.error({ err }, "Vitrin bloğu alınamadı");
    res.status(500).json({ error: "Vitrin bloğu alınamadı" });
  }
});

router.put("/vitrin/:id", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const data = req.body;
    const [updated] = await db.update(vitrinBlokTable).set({
      blok_tipi: data.blok_tipi,
      ad: data.ad,
      baslik: data.baslik,
      aciklama: data.aciklama,
      gorsel_url: data.gorsel_url,
      renk_hex: data.renk_hex,
      fiyat: data.fiyat != null ? String(data.fiyat) : undefined,
      fiyat_etiketi: data.fiyat_etiketi,
      detaylar: data.detaylar || {},
      aktif: data.aktif ?? true,
      sira: data.sira ?? 0,
    }).where(eq(vitrinBlokTable.id, id)).returning();
    if (!updated) return res.status(404).json({ error: "Blok bulunamadı" });
    res.json(updated);
  } catch (err) {
    req.log.error({ err }, "Vitrin bloğu güncellenemedi");
    res.status(500).json({ error: "Vitrin bloğu güncellenemedi" });
  }
});

router.delete("/vitrin/:id", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    await db.delete(vitrinBlokTable).where(eq(vitrinBlokTable.id, id));
    res.status(204).send();
  } catch (err) {
    req.log.error({ err }, "Vitrin bloğu silinemedi");
    res.status(500).json({ error: "Vitrin bloğu silinemedi" });
  }
});

export default router;
