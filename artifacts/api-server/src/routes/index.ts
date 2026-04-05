import { Router, type IRouter } from "express";
import healthRouter from "./health";
import authRouter from "./auth";
import usersRouter from "./users";
import analysisRouter from "./analysis";
import palettesRouter from "./palettes";
import recommendationsRouter from "./recommendations";
import adminRouter from "./admin";

const router: IRouter = Router();

router.use(healthRouter);
router.use(authRouter);
router.use(usersRouter);
router.use(analysisRouter);
router.use(palettesRouter);
router.use(recommendationsRouter);
router.use(adminRouter);

export default router;
