import mongoose from "mongoose";
import PumpSchedule from "../models/PumpSchedule.js";
import PumpController from "../models/PumpController.js";
import Farm from "../models/Farm.js";
import PumpLog from "../models/PumpLog.js";  // add at top

const DAYS = [
  "MONDAY",
  "TUESDAY",
  "WEDNESDAY",
  "THURSDAY",
  "FRIDAY",
  "SATURDAY",
  "SUNDAY",
];

const isValidTime = (t) => /^([01]\d|2[0-3]):([0-5]\d)$/.test(t);

const validateSchedule = (schedule) => {
  if (!schedule || typeof schedule !== "object") return "schedule is required";

  for (const day of DAYS) {
    if (!schedule[day]) continue;

    if (!Array.isArray(schedule[day])) {
      return `${day} should be an array`;
    }

    for (const slot of schedule[day]) {
      if (!slot.startTime || !slot.endTime) {
        return `${day} slot must contain startTime and endTime`;
      }
      if (!isValidTime(slot.startTime) || !isValidTime(slot.endTime)) {
        return `${day} time must be in HH:mm format (example 06:00)`;
      }
      if (slot.startTime >= slot.endTime) {
        return `${day} startTime must be less than endTime`;
      }
    }
  }

  return null;
};

/**
 * POST /api/pump-schedules
 * Create schedule for pump
 */
export const createPumpSchedule = async (req, res) => {
  try {
    const { pumpId, schedule, enabled = true } = req.body;

    if (!pumpId) {
      return res.status(400).json({ message: "pumpId is required" });
    }

    if (!mongoose.Types.ObjectId.isValid(pumpId)) {
      return res.status(400).json({ message: "Invalid pumpId" });
    }

    const pump = await PumpController.findById(pumpId);
    if (!pump) return res.status(404).json({ message: "Pump not found" });

    // ✅ verify ownership
    const farm = await Farm.findOne({ _id: pump.farmId, ownerId: req.user._id });
    if (!farm) return res.status(403).json({ message: "Unauthorized" });

    const errMsg = validateSchedule(schedule);
    if (errMsg) return res.status(400).json({ message: errMsg });

    const exists = await PumpSchedule.findOne({ pumpId });
    if (exists) {
      return res.status(409).json({
        message: "Schedule already exists for this pump. Use update API.",
      });
    }

    const sched = await PumpSchedule.create({
      pumpId,
      enabled,
      schedule,
    });

    res.status(201).json({
      success: true,
      data: sched,
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

/**
 * GET /api/pump-schedules/pump/:pumpId
 */
export const getPumpScheduleByPump = async (req, res) => {
  try {
    const { pumpId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(pumpId)) {
      return res.status(400).json({ message: "Invalid pumpId" });
    }

    const pump = await PumpController.findById(pumpId);
    if (!pump) return res.status(404).json({ message: "Pump not found" });

    // ✅ verify ownership
    const farm = await Farm.findOne({ _id: pump.farmId, ownerId: req.user._id });
    if (!farm) return res.status(403).json({ message: "Unauthorized" });

    const sched = await PumpSchedule.findOne({ pumpId });

    if (!sched) {
      return res.status(404).json({ message: "No schedule found for this pump" });
    }

    res.json({
      success: true,
      data: sched,
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

/**
 * PATCH /api/pump-schedules/pump/:pumpId
 * Update schedule + enable/disable
 */
export const updatePumpScheduleByPump = async (req, res) => {
  try {
    const { pumpId } = req.params;
    const { schedule, enabled } = req.body;

    if (!mongoose.Types.ObjectId.isValid(pumpId)) {
      return res.status(400).json({ message: "Invalid pumpId" });
    }

    const pump = await PumpController.findById(pumpId);
    if (!pump) return res.status(404).json({ message: "Pump not found" });

    // ✅ verify ownership
    const farm = await Farm.findOne({ _id: pump.farmId, ownerId: req.user._id });
    if (!farm) return res.status(403).json({ message: "Unauthorized" });

    if (schedule) {
      const errMsg = validateSchedule(schedule);
      if (errMsg) return res.status(400).json({ message: errMsg });
    }

    const updated = await PumpSchedule.findOneAndUpdate(
      { pumpId },
      {
        ...(schedule ? { schedule } : {}),
        ...(typeof enabled === "boolean" ? { enabled } : {}),
      },
      { new: true, upsert: true } // ✅ creates schedule if missing
    );

    res.json({
      success: true,
      message: "Schedule updated",
      data: updated,
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

/**
 * PATCH /api/pump-schedules/pump/:pumpId/enable
 */
export const enablePumpSchedule = async (req, res) => {
  try {
    const { pumpId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(pumpId)) {
      return res.status(400).json({ message: "Invalid pumpId" });
    }

    const updated = await PumpSchedule.findOneAndUpdate(
      { pumpId },
      { enabled: true },
      { new: true }
    );

    if (!updated) return res.status(404).json({ message: "Schedule not found" });

    res.json({ success: true, data: updated });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

/**
 * PATCH /api/pump-schedules/pump/:pumpId/disable
 */
export const disablePumpSchedule = async (req, res) => {
  try {
    const { pumpId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(pumpId)) {
      return res.status(400).json({ message: "Invalid pumpId" });
    }

    const updated = await PumpSchedule.findOneAndUpdate(
      { pumpId },
      { enabled: false },
      { new: true }
    );

    if (!updated) return res.status(404).json({ message: "Schedule not found" });

    res.json({ success: true, data: updated });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
export const runPumpSchedule = async (req, res) => {
  try {
    const { pumpId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(pumpId)) {
      return res.status(400).json({ message: "Invalid pumpId" });
    }

    const pump = await PumpController.findById(pumpId);
    if (!pump) return res.status(404).json({ message: "Pump not found" });

    // ✅ verify ownership
    const farm = await Farm.findOne({ _id: pump.farmId, ownerId: req.user._id });
    if (!farm) return res.status(403).json({ message: "Unauthorized" });

    const sched = await PumpSchedule.findOne({ pumpId });
    if (!sched) return res.status(404).json({ message: "No schedule found" });

    if (!sched.enabled) {
      return res.json({ success: true, message: "Schedule disabled", pump, sched });
    }

    const now = new Date();
    const day = ["SUNDAY","MONDAY","TUESDAY","WEDNESDAY","THURSDAY","FRIDAY","SATURDAY"][now.getDay()];
    const hh = String(now.getHours()).padStart(2,"0");
    const mm = String(now.getMinutes()).padStart(2,"0");
    const currentTime = `${hh}:${mm}`;

    const slots = sched.schedule?.[day] || [];

    const shouldBeOn = slots.some(
      (s) => s.startTime <= currentTime && currentTime < s.endTime
    );

    // ✅ ON
    if (shouldBeOn && pump.status !== "ON") {
      pump.status = "ON";
      pump.lastOnAt = new Date();

      const log = await PumpLog.create({
        pumpId: pump._id,
        farmId: pump.farmId,
        towerId: pump.towerId,
        startedAt: new Date(),
        triggeredBy: "SCHEDULE",
      });

      pump.currentLogId = log._id;
      await pump.save();

      return res.json({
        success: true,
        message: "Pump turned ON by schedule",
        action: "ON",
        day,
        currentTime,
        pump,
      });
    }

    // ✅ OFF
    if (!shouldBeOn && pump.status !== "OFF") {
      pump.status = "OFF";
      pump.lastOffAt = new Date();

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

      return res.json({
        success: true,
        message: "Pump turned OFF by schedule",
        action: "OFF",
        day,
        currentTime,
        pump,
      });
    }

    res.json({
      success: true,
      message: "No change needed",
      action: "NONE",
      day,
      currentTime,
      pump,
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
export default runPumpSchedule;