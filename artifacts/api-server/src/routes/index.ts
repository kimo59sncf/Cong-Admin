import { Router } from "express";
import healthRouter from "./health";
import employeesRouter from "./employees";
import leavesRouter from "./leaves";
import authRouter from "./auth";

const router = Router();

router.use(healthRouter);
router.use(employeesRouter);
router.use(leavesRouter);
router.use(authRouter);

export default router;
