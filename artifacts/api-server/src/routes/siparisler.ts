import { Router, type IRouter } from "express";
import { db } from "@workspace/db";
import { siparislerTable } from "@workspace/db/schema";
import { eq, desc, like, and, or } from "drizzle-orm";

const router: IRouter = Router();

router.get("/siparisler", async (req, res) => {
  try {
    const { durum, arama } = req.query as Record<string, string>;
    let query = db.select().from(siparislerTable).orderBy(desc(siparislerTable.created_at));

    const conditions = [];
    if (durum) conditions.push(eq(siparislerTable.durum, durum));
    if (arama) {
      conditions.push(
        or(
          like(siparislerTable.musteri_adi, `%${arama}%`),
          like(siparislerTable.musteri_tel, `%${arama}%`)
        )
      );
    }

    let siparisler;
    if (conditions.length > 0) {
      siparisler = await db.select().from(siparislerTable).where(and(...conditions)).orderBy(desc(siparislerTable.created_at));
    } else {
      siparisler = await db.select().from(siparislerTable).orderBy(desc(siparislerTable.created_at));
    }

    res.json(siparisler);
  } catch (err) {
    req.log.error({ err }, "Siparişler alınamadı");
    res.status(500).json({ error: "Siparişler alınamadı" });
  }
});

router.post("/siparisler", async (req, res) => {
  try {
    const data = req.body;
    const [siparis] = await db.insert(siparislerTable).values({
      musteri_adi: data.musteri_adi,
      musteri_tel: data.musteri_tel,
      musteri_adres: data.musteri_adres,
      etkinlik_turu: data.etkinlik_turu || "diger",
      detaylar: data.detaylar || {},
      adimlar: data.adimlar || {},
      toplam_fiyat: data.toplam_fiyat != null && data.toplam_fiyat !== "" && !isNaN(Number(data.toplam_fiyat)) ? Number(data.toplam_fiyat).toFixed(2) : null,
      teslimat_tarihi: data.teslimat_tarihi,
      notlar: data.notlar,
      durum: "onay",
    }).returning();
    res.status(201).json(siparis);
  } catch (err) {
    req.log.error({ err }, "Sipariş oluşturulamadı");
    res.status(500).json({ error: "Sipariş oluşturulamadı" });
  }
});

router.get("/siparisler/:id", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const [siparis] = await db.select().from(siparislerTable).where(eq(siparislerTable.id, id));
    if (!siparis) return res.status(404).json({ error: "Sipariş bulunamadı" });
    res.json(siparis);
  } catch (err) {
    req.log.error({ err }, "Sipariş alınamadı");
    res.status(500).json({ error: "Sipariş alınamadı" });
  }
});

router.put("/siparisler/:id", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const data = req.body;
    const updateData: Record<string, unknown> = {};
    if (data.musteri_adi !== undefined) updateData.musteri_adi = data.musteri_adi;
    if (data.musteri_tel !== undefined) updateData.musteri_tel = data.musteri_tel;
    if (data.musteri_adres !== undefined) updateData.musteri_adres = data.musteri_adres;
    if (data.detaylar !== undefined) updateData.detaylar = data.detaylar;
    if (data.adimlar !== undefined) updateData.adimlar = data.adimlar;
    if (data.pleksi_durum !== undefined) updateData.pleksi_durum = data.pleksi_durum;
    if (data.kapora !== undefined) updateData.kapora = data.kapora != null && !isNaN(Number(data.kapora)) ? Number(data.kapora).toFixed(2) : null;
    if (data.toplam_fiyat !== undefined) updateData.toplam_fiyat = data.toplam_fiyat != null && !isNaN(Number(data.toplam_fiyat)) ? Number(data.toplam_fiyat).toFixed(2) : null;
    if (data.fotograflar !== undefined) updateData.fotograflar = data.fotograflar;
    if (data.teslimat_tarihi !== undefined) updateData.teslimat_tarihi = data.teslimat_tarihi;
    if (data.notlar !== undefined) updateData.notlar = data.notlar;
    updateData.updated_at = new Date();

    const [updated] = await db.update(siparislerTable).set(updateData).where(eq(siparislerTable.id, id)).returning();
    if (!updated) return res.status(404).json({ error: "Sipariş bulunamadı" });
    res.json(updated);
  } catch (err) {
    req.log.error({ err }, "Sipariş güncellenemedi");
    res.status(500).json({ error: "Sipariş güncellenemedi" });
  }
});

router.patch("/siparisler/:id/durum", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const { durum } = req.body;
    const [updated] = await db.update(siparislerTable)
      .set({ durum, updated_at: new Date() })
      .where(eq(siparislerTable.id, id))
      .returning();
    if (!updated) return res.status(404).json({ error: "Sipariş bulunamadı" });
    res.json(updated);
  } catch (err) {
    req.log.error({ err }, "Durum güncellenemedi");
    res.status(500).json({ error: "Durum güncellenemedi" });
  }
});

router.post("/siparisler/:id/fotograflar", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const { fotograf } = req.body;
    const [current] = await db.select().from(siparislerTable).where(eq(siparislerTable.id, id));
    if (!current) return res.status(404).json({ error: "Sipariş bulunamadı" });
    const mevcutFotograflar = (current.fotograflar as string[]) || [];
    const [updated] = await db.update(siparislerTable)
      .set({ fotograflar: [...mevcutFotograflar, fotograf], updated_at: new Date() })
      .where(eq(siparislerTable.id, id))
      .returning();
    res.json(updated);
  } catch (err) {
    req.log.error({ err }, "Fotoğraf eklenemedi");
    res.status(500).json({ error: "Fotoğraf eklenemedi" });
  }
});

router.delete("/siparisler/:id/fotograflar/:index", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const index = parseInt(req.params.index);
    const [current] = await db.select().from(siparislerTable).where(eq(siparislerTable.id, id));
    if (!current) return res.status(404).json({ error: "Sipariş bulunamadı" });
    const mevcutFotograflar = (current.fotograflar as string[]) || [];
    const yeni = mevcutFotograflar.filter((_, i) => i !== index);
    const [updated] = await db.update(siparislerTable)
      .set({ fotograflar: yeni, updated_at: new Date() })
      .where(eq(siparislerTable.id, id))
      .returning();
    res.json(updated);
  } catch (err) {
    req.log.error({ err }, "Fotoğraf silinemedi");
    res.status(500).json({ error: "Fotoğraf silinemedi" });
  }
});

export default router;
