import express from "express";
import {
  createTower,
  getMyTowers,
} from "../controllers/towerController.js";
import protect from "../middleware/authMiddleware.js";

const router = express.Router();

router.post("/", protect, createTower);
router.get("/my", protect, getMyTowers);

export default router;
