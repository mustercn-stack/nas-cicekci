import { Router, type IRouter } from "express";
import healthRouter from "./health";
import siparislerRouter from "./siparisler";
import vitrinRouter from "./vitrin";
import ayarlarRouter from "./ayarlar";
import musterilerRouter from "./musteriler";
import muhasebeRouter from "./muhasebe";
import adminRouter from "./admin";
import urunlerRouter from "./urunler";
import uploadRouter from "./upload";
import giderlerRouter from "./giderler";
import maliyetlerRouter from "./maliyetler";
import ortakOdemelerRouter from "./ortak_odemeler";

const router: IRouter = Router();

router.use(healthRouter);
router.use(siparislerRouter);
router.use(vitrinRouter);
router.use(ayarlarRouter);
router.use(musterilerRouter);
router.use(muhasebeRouter);
router.use(adminRouter);
router.use(urunlerRouter);
router.use(uploadRouter);
router.use(giderlerRouter);
router.use(maliyetlerRouter);
router.use(ortakOdemelerRouter);

export default router;
