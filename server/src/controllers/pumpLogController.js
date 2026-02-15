import mongoose from "mongoose";
import PumpLog from "../models/PumpLog.js";
import PumpController from "../models/PumpController.js";
import Farm from "../models/Farm.js";

/**
 * GET /api/pump-logs/pump/:pumpId
 * Get all logs of a pump
 */
export const getPumpLogs = async (req, res) => {
  try {
    const { pumpId } = req.params;
    const { limit = 100 } = req.query;

    if (!mongoose.Types.ObjectId.isValid(pumpId)) {
      return res.status(400).json({ message: "Invalid pumpId" });
    }

    const pump = await PumpController.findById(pumpId);
    if (!pump) {
      return res.status(404).json({ message: "Pump not found" });
    }

    // ✅ verify ownership
    const farm = await Farm.findOne({
      _id: pump.farmId,
      ownerId: req.user._id,
    });

    if (!farm) {
      return res.status(403).json({ message: "Unauthorized" });
    }

    const logs = await PumpLog.find({ pumpId })
      .sort({ startedAt: -1 })
      .limit(Number(limit));

    res.json({
      success: true,
      count: logs.length,
      data: logs,
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

/**
 * GET /api/pump-logs/tower/:towerId
 * Get logs of all pumps in a tower (since 1 pump/tower you will get same)
 */
export const getTowerPumpLogs = async (req, res) => {
  try {
    const { towerId } = req.params;
    const { limit = 200 } = req.query;

    if (!mongoose.Types.ObjectId.isValid(towerId)) {
      return res.status(400).json({ message: "Invalid towerId" });
    }

    // ✅ find pump for this tower
    const pump = await PumpController.findOne({ towerId });
    if (!pump) {
      return res.status(404).json({ message: "Pump not found for tower" });
    }

    // ✅ verify ownership using farm
    const farm = await Farm.findOne({
      _id: pump.farmId,
      ownerId: req.user._id,
    });

    if (!farm) {
      return res.status(403).json({ message: "Unauthorized" });
    }

    const logs = await PumpLog.find({ towerId })
      .sort({ startedAt: -1 })
      .limit(Number(limit));

    res.json({
      success: true,
      count: logs.length,
      data: logs,
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
