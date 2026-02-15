import express from "express";
import protect from "../middleware/authMiddleware.js";

import {
  createPump,
  getMyPumps,
  updatePumpMode,
  pumpOn,
  pumpOff,
} from "../controllers/pumpController.js";

const router = express.Router();

router.post("/", protect, createPump);
router.get("/my", protect, getMyPumps);

// ✅ Mode control (AUTO / MANUAL)
router.patch("/:pumpId/mode", protect, updatePumpMode);

// 🔌 MANUAL CONTROL
router.post("/:pumpId/on", protect, pumpOn);
router.post("/:pumpId/off", protect, pumpOff);

export default router;
