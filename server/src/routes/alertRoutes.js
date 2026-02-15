import express from "express";
import protect from "../middleware/authMiddleware.js";

import {
  getMyAlerts,
  createAlert,
  markAlertRead,
  resolveAlert,
  deleteAlert,
} from "../controllers/alertController.js";

const router = express.Router();

router.get("/my", protect, getMyAlerts);

// Optional (you can remove later)
router.post("/", protect, createAlert);

router.patch("/:alertId/read", protect, markAlertRead);
router.patch("/:alertId/resolve", protect, resolveAlert);
router.delete("/:alertId", protect, deleteAlert);

export default router;
