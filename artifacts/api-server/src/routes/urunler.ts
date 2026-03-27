import { Router, type IRouter } from "express";
import { db } from "@workspace/db";
import { urunlerTable } from "@workspace/db/schema";
import { eq, asc, and } from "drizzle-orm";

const router: IRouter = Router();

router.get("/urunler", async (req, res) => {
  try {
    const { kategori, tip, aktif } = req.query as Record<string, string>;
    const conditions = [];
    if (kategori) conditions.push(eq(urunlerTable.kategori, kategori));
    if (tip) conditions.push(eq(urunlerTable.tip, tip));
    if (aktif !== undefined) conditions.push(eq(urunlerTable.aktif, aktif !== "false"));
    else conditions.push(eq(urunlerTable.aktif, true));

    const urunler = await db
      .select()
      .from(urunlerTable)
      .where(conditions.length > 0 ? and(...conditions) : undefined)
      .orderBy(asc(urunlerTable.sira), asc(urunlerTable.id));
    res.json(urunler);
  } catch (err) {
    req.log.error({ err }, "Ürünler alınamadı");
    res.status(500).json({ error: "Ürünler alınamadı" });
  }
});

router.get("/urunler/admin/hepsi", async (req, res) => {
  try {
    const urunler = await db
      .select()
      .from(urunlerTable)
      .orderBy(asc(urunlerTable.sira), asc(urunlerTable.id));
    res.json(urunler);
  } catch (err) {
    req.log.error({ err }, "Ürünler alınamadı");
    res.status(500).json({ error: "Ürünler alınamadı" });
  }
});

router.get("/urunler/:id", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const [urun] = await db.select().from(urunlerTable).where(eq(urunlerTable.id, id));
    if (!urun) return res.status(404).json({ error: "Ürün bulunamadı" });
    res.json(urun);
  } catch (err) {
    req.log.error({ err }, "Ürün alınamadı");
    res.status(500).json({ error: "Ürün alınamadı" });
  }
});

router.post("/urunler", async (req, res) => {
  try {
    const data = req.body;
    const [urun] = await db.insert(urunlerTable).values({
      kategori: data.kategori || "kiz_isteme",
      tip: data.tip || "set",
      baslik: data.baslik,
      alt_baslik: data.alt_baslik,
      fiyat: data.fiyat != null && !isNaN(Number(data.fiyat)) ? Number(data.fiyat).toFixed(2) : null,
      gorseller: data.gorseller || [],
      icerik: data.icerik || {},
      etiketler: data.etiketler || [],
      on_secimler: data.on_secimler || {},
      aktif: data.aktif !== false,
      sira: data.sira || 0,
    }).returning();
    res.status(201).json(urun);
  } catch (err) {
    req.log.error({ err }, "Ürün oluşturulamadı");
    res.status(500).json({ error: "Ürün oluşturulamadı" });
  }
});

router.put("/urunler/:id", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const data = req.body;
    const updateData: Record<string, unknown> = {};
    if (data.kategori !== undefined) updateData.kategori = data.kategori;
    if (data.tip !== undefined) updateData.tip = data.tip;
    if (data.baslik !== undefined) updateData.baslik = data.baslik;
    if (data.alt_baslik !== undefined) updateData.alt_baslik = data.alt_baslik;
    if (data.fiyat !== undefined) updateData.fiyat = data.fiyat != null && !isNaN(Number(data.fiyat)) ? Number(data.fiyat).toFixed(2) : null;
    if (data.gorseller !== undefined) updateData.gorseller = data.gorseller;
    if (data.icerik !== undefined) updateData.icerik = data.icerik;
    if (data.etiketler !== undefined) updateData.etiketler = data.etiketler;
    if (data.on_secimler !== undefined) updateData.on_secimler = data.on_secimler;
    if (data.aktif !== undefined) updateData.aktif = data.aktif;
    if (data.sira !== undefined) updateData.sira = data.sira;
    updateData.updated_at = new Date();

    const [updated] = await db.update(urunlerTable).set(updateData).where(eq(urunlerTable.id, id)).returning();
    if (!updated) return res.status(404).json({ error: "Ürün bulunamadı" });
    res.json(updated);
  } catch (err) {
    req.log.error({ err }, "Ürün güncellenemedi");
    res.status(500).json({ error: "Ürün güncellenemedi" });
  }
});

router.delete("/urunler/:id", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const [deleted] = await db.delete(urunlerTable).where(eq(urunlerTable.id, id)).returning();
    if (!deleted) return res.status(404).json({ error: "Ürün bulunamadı" });
    res.json({ success: true });
  } catch (err) {
    req.log.error({ err }, "Ürün silinemedi");
    res.status(500).json({ error: "Ürün silinemedi" });
  }
});

export default router;
