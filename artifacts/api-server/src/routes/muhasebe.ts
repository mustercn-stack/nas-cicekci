import { Router, type IRouter } from "express";
import { db } from "@workspace/db";
import { siparislerTable, maliyetlerTable, ortakOdemelerTable } from "@workspace/db/schema";
import { desc } from "drizzle-orm";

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

async function getMaliyetMap(): Promise<Record<string, number>> {
  let rows = await db.select().from(maliyetlerTable);
  if (rows.length === 0) {
    await db.insert(maliyetlerTable).values(DEFAULT_MALIYETLER);
    rows = await db.select().from(maliyetlerTable);
  }
  const map: Record<string, number> = {};
  for (const r of rows) {
    map[r.bilesen_key] = Number(r.birim_fiyat);
  }
  return map;
}

function getPositiveNumber(d: Record<string, unknown>, ...keys: string[]): number {
  for (const k of keys) {
    const v = d[k];
    if (v !== undefined && v !== null) {
      const n = Number(v);
      if (!isNaN(n) && n > 0) return n;
    }
  }
  return 0;
}

function isTruthy(d: Record<string, unknown>, ...keys: string[]): boolean {
  for (const k of keys) {
    const v = d[k];
    if (v === true || v === "true" || v === 1 || v === "1") return true;
    if (typeof v === "string" && v.trim().length > 0 && v !== "false" && v !== "0") return true;
  }
  return false;
}

function hesaplaMaliyet(detaylar: Record<string, unknown>, maliyetMap: Record<string, number>): number {
  let toplam = 0;
  const d = detaylar;

  const cicekAdet = getPositiveNumber(d, "cicekAdet", "cicek_adedi", "cicek_adet");
  if (cicekAdet > 0) {
    toplam += cicekAdet * (maliyetMap.cicek || 0);
  } else if (isTruthy(d, "buket", "cicek")) {
    toplam += maliyetMap.cicek || 0;
  }

  const cikolataAdet = getPositiveNumber(d, "cikolataAdet", "cikolata_adet", "cikolata_adedi");
  if (cikolataAdet > 0) {
    toplam += cikolataAdet * (maliyetMap.cikolata || 0);
  } else if (isTruthy(d, "cikolata")) {
    toplam += maliyetMap.cikolata || 0;
  }

  const anneAdet = getPositiveNumber(d, "anneAdet", "anne_adet", "anne_adedi");
  if (anneAdet > 0) {
    toplam += anneAdet * (maliyetMap.anne_cicegi || 0);
  } else if (isTruthy(d, "anne_cicegi", "anne")) {
    toplam += maliyetMap.anne_cicegi || 0;
  }

  const kahveAdet = getPositiveNumber(d, "kahveAdet", "kahve_adet", "kahve_adedi");
  if (kahveAdet > 0) {
    toplam += kahveAdet * (maliyetMap.kahve_cicegi || 0);
  } else if (isTruthy(d, "kahve_cicegi", "kahve")) {
    toplam += maliyetMap.kahve_cicegi || 0;
  }

  const drajeAdet = getPositiveNumber(d, "drajeAdet", "draje_adet");
  if (drajeAdet > 0) {
    toplam += drajeAdet * (maliyetMap.draje || 0);
  } else {
    const drajeVal = d.draje;
    if (drajeVal === true || drajeVal === "true") {
      toplam += maliyetMap.draje || 0;
    }
  }

  const sandikStr = String(d.sandik || d.sandik_model || "").toLowerCase();
  if (sandikStr.length > 0) {
    const isOzel =
      sandikStr.includes("gold") ||
      sandikStr.includes("cam") ||
      sandikStr.includes("gümüş") ||
      sandikStr.includes("gumus") ||
      sandikStr.includes("özel") ||
      sandikStr.includes("ozel") ||
      sandikStr.includes("hasir") ||
      sandikStr.includes("hasır");
    toplam += isOzel ? (maliyetMap.ozel_sandik || 0) : (maliyetMap.standart_sandik || 0);
  }

  const aranjanTipi = String(d.aranjanTipi || "").toLowerCase();
  if (aranjanTipi === "tekli" || d.tekli_buket === true || d.tekli_buket === "true") {
    toplam += maliyetMap.tekli_buket || 0;
  }

  const hasPleksi = !!(d.pleksi_yazisi || d.pleksi || d.yazialani);
  if (hasPleksi) {
    toplam += maliyetMap.pleksi || 0;
  }

  toplam += maliyetMap.ambalaj_kagidi || 0;
  toplam += maliyetMap.susleme || 0;
  toplam += maliyetMap.kurdele || 0;

  return Math.round(toplam * 100) / 100;
}

function getISOWeek(date: Date): string {
  const d = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()));
  const dayNum = d.getUTCDay() || 7;
  d.setUTCDate(d.getUTCDate() + 4 - dayNum);
  const yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1));
  const weekNo = Math.ceil((((d.getTime() - yearStart.getTime()) / 86400000) + 1) / 7);
  return `${d.getUTCFullYear()}-W${String(weekNo).padStart(2, "0")}`;
}

router.get("/muhasebe/ozet", async (req, res) => {
  try {
    const siparisler = await db.select().from(siparislerTable);
    const maliyetMap = await getMaliyetMap();

    const toplam_siparis = siparisler.length;
    const teslim_edilen = siparisler.filter(s => s.durum === "teslim").length;
    const bekleyen = siparisler.filter(s => !["teslim", "iptal"].includes(s.durum)).length;
    const iptal_edilen = siparisler.filter(s => s.durum === "iptal").length;
    const teslimSiparisler = siparisler.filter(s => s.durum === "teslim");
    const toplam_gelir = teslimSiparisler.reduce((acc, s) => acc + Number(s.toplam_fiyat || 0), 0);
    const ortalama_siparis = teslim_edilen > 0 ? toplam_gelir / teslim_edilen : 0;

    let toplam_maliyet = 0;

    const aylikMap: Record<string, { gelir: number; maliyet: number; siparis_sayisi: number }> = {};
    const haftalikMap: Record<string, { gelir: number; siparis_sayisi: number }> = {};
    const yillikMap: Record<string, { gelir: number; maliyet: number; siparis_sayisi: number }> = {};

    for (const s of siparisler) {
      if (!s.created_at) continue;
      const tarih = new Date(s.created_at);
      const ay = `${tarih.getFullYear()}-${String(tarih.getMonth() + 1).padStart(2, "0")}`;
      const yil = String(tarih.getFullYear());
      const hafta = getISOWeek(tarih);

      if (!aylikMap[ay]) aylikMap[ay] = { gelir: 0, maliyet: 0, siparis_sayisi: 0 };
      if (!yillikMap[yil]) yillikMap[yil] = { gelir: 0, maliyet: 0, siparis_sayisi: 0 };
      if (!haftalikMap[hafta]) haftalikMap[hafta] = { gelir: 0, siparis_sayisi: 0 };

      aylikMap[ay].siparis_sayisi++;
      yillikMap[yil].siparis_sayisi++;
      haftalikMap[hafta].siparis_sayisi++;

      if (s.durum === "teslim") {
        const gelir = Number(s.toplam_fiyat || 0);
        const maliyet = hesaplaMaliyet(s.detaylar || {}, maliyetMap);
        aylikMap[ay].gelir += gelir;
        aylikMap[ay].maliyet += maliyet;
        yillikMap[yil].gelir += gelir;
        yillikMap[yil].maliyet += maliyet;
        haftalikMap[hafta].gelir += gelir;
        toplam_maliyet += maliyet;
      }
    }

    const aylik_ozet = Object.entries(aylikMap)
      .map(([ay, data]) => ({ ay, ...data }))
      .sort((a, b) => a.ay.localeCompare(b.ay));

    const haftalik_ozet = Object.entries(haftalikMap)
      .map(([hafta, data]) => ({ hafta, ...data }))
      .sort((a, b) => a.hafta.localeCompare(b.hafta))
      .slice(-12);

    const yillik_ozet = Object.entries(yillikMap)
      .map(([yil, data]) => ({ yil, ...data }))
      .sort((a, b) => a.yil.localeCompare(b.yil));

    const toplam_kar = toplam_gelir - toplam_maliyet;
    const ortak1_pay = toplam_kar / 2;
    const ortak2_pay = toplam_kar / 2;

    const odemeler = await db.select().from(ortakOdemelerTable);
    const ortak2_odenen = odemeler
      .filter(o => o.ortak_no === 2)
      .reduce((acc, o) => acc + Number(o.tutar), 0);
    const ortak2_kalan = ortak2_pay - ortak2_odenen;

    res.json({
      toplam_gelir,
      toplam_siparis,
      teslim_edilen,
      bekleyen,
      iptal_edilen,
      ortalama_siparis,
      toplam_maliyet,
      toplam_kar,
      ortak1_pay,
      ortak2_pay,
      ortak2_odenen,
      ortak2_kalan,
      aylik_ozet,
      haftalik_ozet,
      yillik_ozet,
    });
  } catch (err) {
    req.log.error({ err }, "Muhasebe ozeti alinamadi");
    res.status(500).json({ error: "Muhasebe ozeti alinamadi" });
  }
});

router.get("/muhasebe/siparisler-maliyet", async (req, res) => {
  try {
    const siparisler = await db
      .select()
      .from(siparislerTable)
      .orderBy(desc(siparislerTable.created_at));
    const maliyetMap = await getMaliyetMap();

    const result = siparisler.map(s => {
      const satis_fiyati = Number(s.toplam_fiyat || 0);
      const maliyet = hesaplaMaliyet(s.detaylar || {}, maliyetMap);
      const kar = satis_fiyati - maliyet;
      return {
        id: s.id,
        musteri_adi: s.musteri_adi,
        durum: s.durum,
        etkinlik_turu: s.etkinlik_turu,
        teslimat_tarihi: s.teslimat_tarihi,
        created_at: s.created_at,
        satis_fiyati,
        maliyet,
        kar,
      };
    });

    res.json(result);
  } catch (err) {
    req.log.error({ err }, "Siparis maliyet listesi alinamadi");
    res.status(500).json({ error: "Siparis maliyet listesi alinamadi" });
  }
});

export default router;
