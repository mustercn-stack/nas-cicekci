import { Router, type IRouter } from "express";
import { db } from "@workspace/db";
import { ayarlarTable } from "@workspace/db/schema";

const router: IRouter = Router();

router.post("/admin/login", async (req, res) => {
  try {
    const { pin } = req.body;
    const ayarlar = await db.select().from(ayarlarTable).limit(1);
    
    let adminPin = "1234";
    if (ayarlar.length > 0 && ayarlar[0].admin_pin) {
      adminPin = ayarlar[0].admin_pin;
    }
    
    if (pin === adminPin) {
      res.json({ success: true, token: Buffer.from(`admin:${Date.now()}`).toString("base64") });
    } else {
      res.status(401).json({ success: false, token: "" });
    }
  } catch (err) {
    req.log.error({ err }, "Login hatası");
    res.status(500).json({ error: "Giriş hatası" });
  }
});

export default router;
