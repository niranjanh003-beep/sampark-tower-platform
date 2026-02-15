import PumpController from "../models/PumpController.js";
import Farm from "../models/Farm.js";
import PumpLog from "../models/PumpLog.js";

/**
 * CREATE PUMP
 * POST /api/pumps
 */
export const createPump = async (req, res) => {
  try {
    const { farmId, towerId, pumpName, pumpType, powerSource } = req.body;

    if (!farmId || !towerId || !pumpName || !pumpType || !powerSource) {
      return res.status(400).json({
        message: "All fields are required",
      });
    }

    // ✅ verify farm ownership
    const farm = await Farm.findOne({
      _id: farmId,
      ownerId: req.user._id,
    });

    if (!farm) {
      return res.status(403).json({
        message: "Farm not found or not authorized",
      });
    }

    const pump = await PumpController.create({
      farmId,
      towerId,
      pumpName,
      pumpType,
      powerSource,
      status: "OFF",
      mode: "MANUAL",
    });

    res.status(201).json({
      success: true,
      data: pump,
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

/**
 * GET MY PUMPS
 * GET /api/pumps/my
 */
export const getMyPumps = async (req, res) => {
  try {
    const farms = await Farm.find({ ownerId: req.user._id }).select("_id");
    const farmIds = farms.map((f) => f._id);

    const pumps = await PumpController.find({
      farmId: { $in: farmIds },
    });

    res.json({
      success: true,
      count: pumps.length,
      data: pumps,
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

/**
 * UPDATE PUMP MODE
 * PATCH /api/pumps/:pumpId/mode
 * Body: { "mode": "AUTO" } OR { "mode": "MANUAL" }
 */
export const updatePumpMode = async (req, res) => {
  try {
    const { pumpId } = req.params;
    const { mode } = req.body;

    if (!mode || !["AUTO", "MANUAL"].includes(mode)) {
      return res.status(400).json({
        message: "mode must be AUTO or MANUAL",
      });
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

    pump.mode = mode;
    await pump.save();

    res.json({
      success: true,
      message: `Pump mode updated to ${mode}`,
      data: pump,
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

/**
 * PUMP ON
 * POST /api/pumps/:pumpId/on
 */
export const pumpOn = async (req, res) => {
  try {
    const { pumpId } = req.params;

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

    // ✅ already ON
    if (pump.status === "ON") {
      return res.json({
        success: true,
        message: "Pump already ON",
        data: pump,
      });
    }

    pump.status = "ON";
    pump.lastOnAt = new Date();

    // ✅ create log start
    const log = await PumpLog.create({
      pumpId: pump._id,
      farmId: pump.farmId,
      towerId: pump.towerId,
      startedAt: new Date(),
      triggeredBy: "MANUAL",
    });

    pump.currentLogId = log._id;

    await pump.save();

    res.json({
      success: true,
      message: "Pump turned ON",
      logId: log._id,
      data: pump,
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

/**
 * PUMP OFF
 * POST /api/pumps/:pumpId/off
 */
export const pumpOff = async (req, res) => {
  try {
    const { pumpId } = req.params;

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

    // ✅ already OFF
    if (pump.status === "OFF") {
      return res.json({
        success: true,
        message: "Pump already OFF",
        data: pump,
      });
    }

    pump.status = "OFF";
    pump.lastOffAt = new Date();

    // ✅ close current log
    if (pump.currentLogId) {
      const log = await PumpLog.findById(pump.currentLogId);

      if (log && !log.endedAt) {
        log.endedAt = new Date();
        const diffMs = log.endedAt - log.startedAt;
        log.durationMinutes = Math.round(diffMs / 60000);
        await log.save();
      }

      pump.currentLogId = null;
    }

    await pump.save();

    res.json({
      success: true,
      message: "Pump turned OFF",
      data: pump,
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
