import express from "express";
import protect from "../middleware/authMiddleware.js";

import {
  createPumpSchedule,
  getPumpScheduleByPump,
  updatePumpScheduleByPump,
  enablePumpSchedule,
  disablePumpSchedule,
  runPumpSchedule,          // ✅ NEW
} from "../controllers/pumpScheduleController.js";

const router = express.Router();

router.post("/", protect, createPumpSchedule);

router.get("/pump/:pumpId", protect, getPumpScheduleByPump);
router.patch("/pump/:pumpId", protect, updatePumpScheduleByPump);

router.patch("/pump/:pumpId/enable", protect, enablePumpSchedule);
router.patch("/pump/:pumpId/disable", protect, disablePumpSchedule);

// ✅ RUN schedule check (turn ON/OFF automatically)
router.post("/run/:pumpId", protect, runPumpSchedule);

export default router;
