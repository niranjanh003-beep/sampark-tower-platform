import express from "express";
import protect from "../middleware/authMiddleware.js";
import { createPump, pumpOn, pumpOff } from "../controllers/pumpController.js";

const router = express.Router();

router.post("/", protect, createPump);
router.post("/:pumpId/on", protect, pumpOn);
router.post("/:pumpId/off", protect, pumpOff);

export default router;
