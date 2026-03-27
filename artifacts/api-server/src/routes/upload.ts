import { Router, type IRouter } from "express";
import fs from "fs";
import path from "path";
import { randomUUID } from "crypto";

const router: IRouter = Router();

const UPLOADS_DIR = path.join(process.cwd(), "uploads");
if (!fs.existsSync(UPLOADS_DIR)) {
  fs.mkdirSync(UPLOADS_DIR, { recursive: true });
}

router.post("/upload", async (req, res) => {
  try {
    const { base64, mimetype = "image/jpeg" } = req.body as { base64?: string; mimetype?: string };
    if (!base64) {
      return res.status(400).json({ error: "base64 verisi gerekli" });
    }

    const base64Data = base64.includes(",") ? base64.split(",")[1] : base64;
    const ext = mimetype === "image/png" ? "png" : mimetype === "image/webp" ? "webp" : "jpg";
    const filename = `${randomUUID()}.${ext}`;
    const filepath = path.join(UPLOADS_DIR, filename);

    const buffer = Buffer.from(base64Data, "base64");
    fs.writeFileSync(filepath, buffer);

    const domain = process.env.REPLIT_DEV_DOMAIN || req.get("host") || "localhost:3001";
    const url = `https://${domain}/uploads/${filename}`;

    res.status(201).json({ url, filename });
  } catch (err: any) {
    req.log.error({ err }, "Upload hatası");
    res.status(500).json({ error: "Dosya yüklenemedi" });
  }
});

export default router;
