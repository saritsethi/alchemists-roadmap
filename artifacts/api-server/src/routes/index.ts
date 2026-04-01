import { Router, type IRouter } from "express";
import healthRouter from "./health";
import guestsRouter from "./guests";
import strategyRouter from "./strategy";

const router: IRouter = Router();

router.use(healthRouter);
router.use(guestsRouter);
router.use(strategyRouter);

export default router;
