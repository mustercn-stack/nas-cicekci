import { Router, type IRouter } from "express";
import { db } from "@workspace/db";
import { ayarlarTable } from "@workspace/db/schema";

const router: IRouter = Router();

router.get("/ayarlar", async (req, res) => {
  try {
    const ayarlar = await db.select().from(ayarlarTable).limit(1);
    if (ayarlar.length === 0) {
      const [yeni] = await db.insert(ayarlarTable).values({
        admin_pin: "1234",
        kapora_orani: "30",
      }).returning();
      return res.json(yeni);
    }
    res.json(ayarlar[0]);
  } catch (err) {
    req.log.error({ err }, "Ayarlar alınamadı");
    res.status(500).json({ error: "Ayarlar alınamadı" });
  }
});

router.put("/ayarlar", async (req, res) => {
  try {
    const data = req.body;
    const mevcut = await db.select().from(ayarlarTable).limit(1);
    
    const fields = {
      isletme_adi: data.isletme_adi,
      isletme_aciklama: data.isletme_aciklama,
      iban: data.iban,
      iban2: data.iban2,
      iban_sahibi: data.iban_sahibi,
      kapora_orani: data.kapora_orani?.toString(),
      anne_fiyat: data.anne_fiyat?.toString(),
      kahve_fiyat: data.kahve_fiyat?.toString(),
      pleksi_fiyat: data.pleksi_fiyat?.toString(),
      cikolata_fiyat: data.cikolata_fiyat?.toString(),
      min_siparis_tutari: data.min_siparis_tutari?.toString(),
      pleksici_tel: data.pleksici_tel,
      admin_pin: data.admin_pin,
      whatsapp_tel: data.whatsapp_tel,
      ortaklar: data.ortaklar != null ? JSON.stringify(data.ortaklar) : undefined,
    };

    let result;
    if (mevcut.length === 0) {
      const [yeni] = await db.insert(ayarlarTable).values(fields).returning();
      result = yeni;
    } else {
      const [updated] = await db.update(ayarlarTable).set(fields).returning();
      result = updated;
    }
    res.json(result);
  } catch (err) {
    req.log.error({ err }, "Ayarlar güncellenemedi");
    res.status(500).json({ error: "Ayarlar güncellenemedi" });
  }
});

export default router;
