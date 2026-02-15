import express from "express";
import { protect } from "../middleware/authMiddleware.js";
import {
  ingestWeatherData,
  getLatestWeatherForFarm
} from "../controllers/weatherController.js";

const router = express.Router();

router.post("/", protect, ingestWeatherData);
router.get("/farm/:farmId/latest", protect, getLatestWeatherForFarm);

export default router;
