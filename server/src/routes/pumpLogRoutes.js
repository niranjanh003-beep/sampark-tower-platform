import express from "express";
import protect from "../middleware/authMiddleware.js";

import {
  getPumpLogs,
  getTowerPumpLogs,
} from "../controllers/pumpLogController.js";

const router = express.Router();

// ✅ pump logs
router.get("/pump/:pumpId", protect, getPumpLogs);

// ✅ tower logs
router.get("/tower/:towerId", protect, getTowerPumpLogs);
router.get("/test", (req, res) => {
  res.json({ message: "pump log routes working" });
});

export default router;
