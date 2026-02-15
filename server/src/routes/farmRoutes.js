import express from "express";
import { protect } from "../middleware/authMiddleware.js";
import {
  createFarm,
  getMyFarms,
  assignTowerToFarm
} from "../controllers/farmController.js";

const router = express.Router();

router.post("/", protect, createFarm);
router.get("/my", protect, getMyFarms);
router.post("/:farmId/assign-tower", protect, assignTowerToFarm);

export default router;
