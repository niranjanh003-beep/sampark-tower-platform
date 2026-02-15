import mongoose from "mongoose";
import Rule from "../models/Rule.js";
import Farm from "../models/Farm.js";
import Pump from "../models/PumpController.js";
import SensorReading from "../models/SensorReading.js";
import { createAlertOnce } from "../utils/createAlertOnce.js";

/**
 * POST /api/rules
 * Create new automation rule
 */
export const createRule = async (req, res) => {
  try {
    const {
      farmId,
      towerId,
      pumpId,
      ruleName,
      moistureLow = 20,
      moistureHigh = 30,
      cooldownMinutes = 10,
      rainfallStopThreshold = 0,
    } = req.body;

    if (!farmId || !towerId || !pumpId) {
      return res.status(400).json({
        message: "farmId, towerId and pumpId are required",
      });
    }

    if (!mongoose.Types.ObjectId.isValid(farmId)) {
      return res.status(400).json({ message: "Invalid farmId" });
    }
    if (!mongoose.Types.ObjectId.isValid(towerId)) {
      return res.status(400).json({ message: "Invalid towerId" });
    }
    if (!mongoose.Types.ObjectId.isValid(pumpId)) {
      return res.status(400).json({ message: "Invalid pumpId" });
    }

    // ✅ verify farm ownership
    const farm = await Farm.findOne({ _id: farmId, ownerId: req.user._id });
    if (!farm) {
      return res.status(403).json({ message: "Farm not found or unauthorized" });
    }

    // ✅ verify pump exists + belongs to that farm/tower
    const pump = await Pump.findOne({ _id: pumpId, farmId, towerId });
    if (!pump) {
      return res.status(404).json({
        message: "Pump not found for this tower/farm",
      });
    }

    const rule = await Rule.create({
      ownerId: req.user._id,
      farmId,
      towerId,
      pumpId,
      ruleName: ruleName || "Auto Irrigation Rule",
      moistureLow,
      moistureHigh,
      cooldownMinutes,
      rainfallStopThreshold,
    });

    res.status(201).json({ success: true, data: rule });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

/**
 * GET /api/rules/tower/:towerId
 * List rules for a tower
 */
export const getTowerRules = async (req, res) => {
  try {
    const { towerId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(towerId)) {
      return res.status(400).json({ message: "Invalid towerId" });
    }

    const rules = await Rule.find({
      towerId,
      ownerId: req.user._id,
    }).sort({ createdAt: -1 });

    res.json({ success: true, count: rules.length, data: rules });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

/**
 * PATCH /api/rules/:ruleId
 * Update rule values
 */
export const updateRule = async (req, res) => {
  try {
    const { ruleId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(ruleId)) {
      return res.status(400).json({ message: "Invalid ruleId" });
    }

    const updated = await Rule.findOneAndUpdate(
      { _id: ruleId, ownerId: req.user._id },
      req.body,
      { new: true }
    );

    if (!updated) {
      return res.status(404).json({ message: "Rule not found" });
    }

    res.json({ success: true, data: updated });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

/**
 * DELETE /api/rules/:ruleId
 */
export const deleteRule = async (req, res) => {
  try {
    const { ruleId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(ruleId)) {
      return res.status(400).json({ message: "Invalid ruleId" });
    }

    const deleted = await Rule.findOneAndDelete({
      _id: ruleId,
      ownerId: req.user._id,
    });

    if (!deleted) {
      return res.status(404).json({ message: "Rule not found" });
    }

    res.json({ success: true, message: "Rule deleted" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

/**
 * POST /api/rules/:ruleId/enable
 */
export const enableRule = async (req, res) => {
  try {
    const { ruleId } = req.params;

    const rule = await Rule.findOneAndUpdate(
      { _id: ruleId, ownerId: req.user._id },
      { isEnabled: true },
      { new: true }
    );

    if (!rule) return res.status(404).json({ message: "Rule not found" });

    res.json({ success: true, data: rule });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

/**
 * POST /api/rules/:ruleId/disable
 */
export const disableRule = async (req, res) => {
  try {
    const { ruleId } = req.params;

    const rule = await Rule.findOneAndUpdate(
      { _id: ruleId, ownerId: req.user._id },
      { isEnabled: false },
      { new: true }
    );

    if (!rule) return res.status(404).json({ message: "Rule not found" });

    res.json({ success: true, data: rule });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

/**
 * POST /api/rules/run/:towerId
 * Executes automation based on latest SensorReading + Rule thresholds
 */
export const runTowerAutomation = async (req, res) => {
  try {
    const { towerId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(towerId)) {
      return res.status(400).json({ message: "Invalid towerId" });
    }

    // ✅ get enabled latest rule
    const rule = await Rule.findOne({
      towerId,
      ownerId: req.user._id,
      isEnabled: true,
    }).sort({ createdAt: -1 });

    if (!rule) {
      return res.status(404).json({
        message: "No enabled rule found for this tower",
      });
    }

    // ✅ get pump linked to rule
    const pump = await Pump.findOne({
      _id: rule.pumpId,
      towerId,
    });

    if (!pump) {
      return res.status(404).json({ message: "Pump not found for this rule" });
    }

    // ✅ must be AUTO mode
    if (pump.mode !== "AUTO") {
      return res.status(400).json({
        message: "Pump is not in AUTO mode",
        pumpMode: pump.mode,
      });
    }

    // ✅ get latest reading
    const latestReading = await SensorReading.findOne({
      towerId,
      ownerId: req.user._id,
    }).sort({ recordedAt: -1 });

    if (!latestReading) {
      return res.status(404).json({
        message: "No sensor readings found for this tower",
      });
    }

    let action = "NONE";

    const rainfallValue = latestReading.rainfall ?? 0;
    const soilMoistureValue = latestReading.soilMoisture ?? 0;

    // 🌧 Stop if rainfall detected
    if (rainfallValue > rule.rainfallStopThreshold) {
      // ✅ ALERT (dedup 30 mins)
      await createAlertOnce({
        ownerId: req.user._id,
        farmId: rule.farmId,
        towerId: rule.towerId,
        parameter: "rainfall",
        value: rainfallValue,
        severity: "warning",
        message: `Rain detected (${rainfallValue}). Pump stopped automatically.`,
        dedupMinutes: 30,
      });

      if (pump.status !== "OFF") {
        pump.status = "OFF";
        pump.lastOffAt = new Date();
        await pump.save();
        action = "PUMP_OFF_RAIN";
      }
    } else {
      // 🌱 Moisture based
      if (soilMoistureValue < rule.moistureLow) {
        // ✅ ALERT (dedup 30 mins)
        await createAlertOnce({
          ownerId: req.user._id,
          farmId: rule.farmId,
          towerId: rule.towerId,
          parameter: "soilMoisture",
          value: soilMoistureValue,
          severity: "warning",
          message: `Low soil moisture (${soilMoistureValue}). Pump ON triggered.`,
          dedupMinutes: 30,
        });

        if (pump.status !== "ON") {
          pump.status = "ON";
          pump.lastOnAt = new Date();
          await pump.save();
          action = "PUMP_ON_LOW_MOISTURE";
        }
      } else if (soilMoistureValue > rule.moistureHigh) {
        // ✅ ALERT (dedup 30 mins)
        await createAlertOnce({
          ownerId: req.user._id,
          farmId: rule.farmId,
          towerId: rule.towerId,
          parameter: "soilMoisture",
          value: soilMoistureValue,
          severity: "info",
          message: `Soil moisture high (${soilMoistureValue}). Pump OFF triggered.`,
          dedupMinutes: 30,
        });

        if (pump.status !== "OFF") {
          pump.status = "OFF";
          pump.lastOffAt = new Date();
          await pump.save();
          action = "PUMP_OFF_HIGH_MOISTURE";
        }
      }
    }

    res.json({
      success: true,
      message: "Automation executed",
      action,
      rule,
      latestReading,
      pump,
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
