import express from "express";
import protect from "../middleware/authMiddleware.js";

import {
  createRule,
  getTowerRules,
  updateRule,
  deleteRule,
  enableRule,
  disableRule,
  runTowerAutomation,
} from "../controllers/ruleController.js";

const router = express.Router();

router.post("/", protect, createRule);
router.get("/tower/:towerId", protect, getTowerRules);
router.patch("/:ruleId", protect, updateRule);
router.delete("/:ruleId", protect, deleteRule);

router.post("/:ruleId/enable", protect, enableRule);
router.post("/:ruleId/disable", protect, disableRule);

// ✅ Run automation for a tower
router.post("/run/:towerId", protect, runTowerAutomation);

export default router;
