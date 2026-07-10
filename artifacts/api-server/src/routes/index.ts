import { Router, type IRouter } from "express";
import healthRouter from "./health";
import authRouter from "./auth";
import usersRouter from "./users";
import contentRouter from "./content";
import learningRouter from "./learning";
import gamificationRouter from "./gamification";
import aiRouter from "./ai";
import searchRouter from "./search";
import dashboardRouter from "./dashboard";

const router: IRouter = Router();

router.use(healthRouter);
router.use(authRouter);
router.use(usersRouter);
router.use(contentRouter);
router.use(learningRouter);
router.use(gamificationRouter);
router.use(aiRouter);
router.use(searchRouter);
router.use(dashboardRouter);

export default router;
