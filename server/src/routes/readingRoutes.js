import express from "express";
import protect from "../middleware/authMiddleware.js";

import {
  createReading,
  getLatestTowerReading,
  getTowerReadings,
  getFarmLatestReadings,
  getTowerMetricHistory,
} from "../controllers/readingController.js";

const router = express.Router();

// ✅ Create sensor snapshot reading
router.post("/", protect, createReading);

// ✅ Farm Dashboard (keep above tower/:towerId)
router.get("/farm/:farmId/latest", protect, getFarmLatestReadings);

// ✅ Latest reading
router.get("/tower/:towerId/latest", protect, getLatestTowerReading);

// ✅ Metric history for graphs (ph, ec, soilMoisture etc.)
router.get("/tower/:towerId/history", protect, getTowerMetricHistory);

// ✅ Raw history (all readings)
router.get("/tower/:towerId", protect, getTowerReadings);

export default router;
