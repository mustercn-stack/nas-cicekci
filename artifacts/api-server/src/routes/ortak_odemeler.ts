import { Router, type IRouter } from "express";
import { db } from "@workspace/db";
import { ortakOdemelerTable } from "@workspace/db/schema";
import { eq, desc } from "drizzle-orm";

const router: IRouter = Router();

router.get("/ortak-odemeler", async (req, res) => {
  try {
    const rows = await db
      .select()
      .from(ortakOdemelerTable)
      .orderBy(desc(ortakOdemelerTable.tarih));
    res.json(rows);
  } catch (err) {
    req.log.error({ err }, "Ortak ödemeleri alınamadı");
    res.status(500).json({ error: "Ortak ödemeleri alınamadı" });
  }
});

router.post("/ortak-odemeler", async (req, res) => {
  try {
    const { ortak_no = 2, tutar, aciklama, tarih } = req.body;
    if (!tutar || !tarih) {
      return res.status(400).json({ error: "tutar ve tarih zorunlu" });
    }
    const [row] = await db
      .insert(ortakOdemelerTable)
      .values({ ortak_no, tutar: String(tutar), aciklama, tarih })
      .returning();
    res.status(201).json(row);
  } catch (err) {
    req.log.error({ err }, "Ortak ödemesi eklenemedi");
    res.status(500).json({ error: "Ortak ödemesi eklenemedi" });
  }
});

export default router;
