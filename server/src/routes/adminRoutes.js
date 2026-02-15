import express from "express";
import { protect } from "../middleware/authMiddleware.js";
import { adminOnly } from "../middleware/authMiddleware.js";

import {
  getAdminOverview,
  getAllTowersAdmin,
  getTowerDetailsAdmin,
  updateTowerExpiryAdmin,
  updateTowerActiveStatusAdmin,
} from "../controllers/adminController.js";

const router = express.Router();

router.get("/overview", protect, adminOnly, getAdminOverview);
router.get("/towers", protect, adminOnly, getAllTowersAdmin);
router.get("/towers/:towerId", protect, adminOnly, getTowerDetailsAdmin);
router.patch("/towers/:towerId/expiry", protect, adminOnly, updateTowerExpiryAdmin);
router.patch("/towers/:towerId/status", protect, adminOnly, updateTowerActiveStatusAdmin);

export default router;
