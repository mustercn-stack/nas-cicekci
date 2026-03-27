import { Router, type IRouter } from "express";
import { db } from "@workspace/db";
import { siparislerTable, musterilerProfilTable } from "@workspace/db/schema";
import { desc } from "drizzle-orm";
import { sql } from "drizzle-orm";

const router: IRouter = Router();

router.get("/musteriler", async (req, res) => {
  try {
    const { arama } = req.query as Record<string, string>;

    const whereClause = arama
      ? `WHERE (musteri_adi ILIKE '%${arama.replace(/'/g, "''")}%' OR musteri_tel LIKE '%${arama.replace(/'/g, "''")}%')`
      : "";

    const query = `
      SELECT
        s.musteri_tel as tel,
        s.musteri_adi as ad,
        s.musteri_adres as adres,
        COUNT(*) as siparis_sayisi,
        SUM(CAST(s.toplam_fiyat AS DECIMAL)) as toplam_harcama,
        MAX(s.created_at) as son_siparis,
        MIN(s.created_at) as ilk_siparis,
        COALESCE(mp.vip, false) as vip,
        COALESCE(mp.notlar, '') as notlar,
        COALESCE(mp.etiket, '') as etiket
      FROM siparisler s
      LEFT JOIN musteriler_profil mp ON mp.tel = s.musteri_tel
      ${whereClause}
      GROUP BY s.musteri_tel, s.musteri_adi, s.musteri_adres, mp.vip, mp.notlar, mp.etiket
      ORDER BY son_siparis DESC
    `;

    const result = await db.execute(sql.raw(query));
    const musteriler = result.rows.map((r: Record<string, unknown>) => ({
      id: r.tel,
      ad: r.ad,
      tel: r.tel,
      adres: r.adres,
      vip: r.vip === true || r.vip === "true",
      notlar: r.notlar || "",
      etiket: r.etiket || "",
      siparis_sayisi: Number(r.siparis_sayisi) || 0,
      toplam_harcama: Number(r.toplam_harcama) || 0,
      son_siparis: r.son_siparis,
      ilk_siparis: r.ilk_siparis,
    }));

    res.json(musteriler);
  } catch (err) {
    req.log.error({ err }, "Müşteriler alınamadı");
    res.status(500).json({ error: "Müşteriler alınamadı" });
  }
});

router.get("/musteriler/:tel", async (req, res) => {
  try {
    const tel = decodeURIComponent(req.params.tel);

    const siparisler = await db
      .select()
      .from(siparislerTable)
      .where(sql`${siparislerTable.musteri_tel} = ${tel}`)
      .orderBy(desc(siparislerTable.created_at));

    if (siparisler.length === 0) {
      return res.status(404).json({ error: "Müşteri bulunamadı" });
    }

    const profilRows = await db
      .select()
      .from(musterilerProfilTable)
      .where(sql`${musterilerProfilTable.tel} = ${tel}`);

    const profil = profilRows[0] || { vip: false, notlar: "", etiket: "" };
    const ilk = siparisler[0];

    res.json({
      musteri: {
        id: tel,
        ad: ilk.musteri_adi,
        tel: ilk.musteri_tel,
        adres: ilk.musteri_adres,
        vip: profil.vip ?? false,
        notlar: profil.notlar || "",
        etiket: profil.etiket || "",
        siparis_sayisi: siparisler.length,
        toplam_harcama: siparisler.reduce((acc, s) => acc + Number(s.toplam_fiyat || 0), 0),
        son_siparis: ilk.created_at,
        ilk_siparis: siparisler[siparisler.length - 1].created_at,
      },
      siparisler,
    });
  } catch (err) {
    req.log.error({ err }, "Müşteri alınamadı");
    res.status(500).json({ error: "Müşteri alınamadı" });
  }
});

router.put("/musteriler/:tel", async (req, res) => {
  try {
    const tel = decodeURIComponent(req.params.tel);
    const { vip, notlar, etiket } = req.body as { vip?: boolean; notlar?: string; etiket?: string };

    const existing = await db
      .select()
      .from(musterilerProfilTable)
      .where(sql`${musterilerProfilTable.tel} = ${tel}`);

    if (existing.length > 0) {
      await db
        .update(musterilerProfilTable)
        .set({
          ...(vip !== undefined && { vip }),
          ...(notlar !== undefined && { notlar }),
          ...(etiket !== undefined && { etiket }),
          updated_at: new Date(),
        })
        .where(sql`${musterilerProfilTable.tel} = ${tel}`);
    } else {
      await db.insert(musterilerProfilTable).values({
        tel,
        vip: vip ?? false,
        notlar: notlar ?? "",
        etiket: etiket ?? "",
      });
    }

    res.json({ success: true });
  } catch (err) {
    req.log.error({ err }, "Müşteri güncellenemedi");
    res.status(500).json({ error: "Müşteri güncellenemedi" });
  }
});

export default router;
