import { Router, type IRouter } from "express";
import healthRouter from "./health";
import usersRouter from "./users";
import analysisRouter from "./analysis";
import palettesRouter from "./palettes";
import recommendationsRouter from "./recommendations";
import adminRouter from "./admin";
import storageRouter from "./storage";

const router: IRouter = Router();

router.use(healthRouter);
router.use(storageRouter);
router.use(usersRouter);
router.use(analysisRouter);
router.use(palettesRouter);
router.use(recommendationsRouter);
router.use(adminRouter);

export default router;
