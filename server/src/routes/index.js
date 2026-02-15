import express from "express";

import authRoutes from "./authRoutes.js";
import farmRoutes from "./farmRoutes.js";
import towerRoutes from "./towerRoutes.js";
import sensorRoutes from "./sensorRoutes.js";
import readingRoutes from "./readingRoutes.js";
import pumpRoutes from "./pumpRoutes.js";
import pumpScheduleRoutes from "./pumpScheduleRoutes.js";
import pumpLogRoutes from "./pumpLogRoutes.js";
import ruleRoutes from "./ruleRoutes.js";
import alertRoutes from "./alertRoutes.js";
import dashboardRoutes from "./dashboardRoutes.js";

const router = express.Router();

router.use("/auth", authRoutes);
router.use("/farms", farmRoutes);
router.use("/towers", towerRoutes);
router.use("/sensors", sensorRoutes);
router.use("/readings", readingRoutes);
router.use("/pumps", pumpRoutes);
router.use("/pump-schedules", pumpScheduleRoutes);
router.use("/pump-logs", pumpLogRoutes);
router.use("/rules", ruleRoutes);
router.use("/alerts", alertRoutes);
router.use("/dashboard", dashboardRoutes);

export default router;
