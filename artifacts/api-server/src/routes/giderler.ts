import { Router, type IRouter } from "express";
import { db } from "@workspace/db";
import { giderlerTable } from "@workspace/db/schema";
import { eq, desc } from "drizzle-orm";

const router: IRouter = Router();

router.get("/giderler", async (req, res) => {
  try {
    const giderler = await db.select().from(giderlerTable).orderBy(desc(giderlerTable.tarih));
    res.json(giderler);
  } catch (err) {
    req.log.error({ err }, "Giderler alınamadı");
    res.status(500).json({ error: "Giderler alınamadı" });
  }
});

router.post("/giderler", async (req, res) => {
  try {
    const { tarih, aciklama, tutar, kategori, notlar } = req.body;
    if (!tarih || !aciklama || !tutar) {
      return res.status(400).json({ error: "tarih, aciklama ve tutar zorunlu" });
    }
    const [gider] = await db.insert(giderlerTable).values({
      tarih,
      aciklama,
      tutar: String(tutar),
      kategori: kategori || "genel",
      notlar,
    }).returning();
    res.status(201).json(gider);
  } catch (err) {
    req.log.error({ err }, "Gider eklenemedi");
    res.status(500).json({ error: "Gider eklenemedi" });
  }
});

router.delete("/giderler/:id", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    await db.delete(giderlerTable).where(eq(giderlerTable.id, id));
    res.json({ ok: true });
  } catch (err) {
    req.log.error({ err }, "Gider silinemedi");
    res.status(500).json({ error: "Gider silinemedi" });
  }
});

export default router;
