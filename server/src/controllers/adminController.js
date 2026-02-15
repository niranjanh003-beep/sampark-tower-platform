import mongoose from "mongoose";
import User from "../models/User.js";
import Farm from "../models/Farm.js";
import Tower from "../models/Tower.js";
import PumpController from "../models/PumpController.js";
import PumpLog from "../models/PumpLog.js";
import Alert from "../models/Alert.js";
import SensorReading from "../models/SensorReading.js";

/**
 * ✅ ADMIN DASHBOARD OVERVIEW
 * GET /api/admin/overview
 * Returns:
 * - total towers
 * - online/offline counts
 * - expiring soon towers
 * - unread alerts count
 */
export const getAdminOverview = async (req, res) => {
  try {
    const now = new Date();
    const expSoon = new Date(now);
    expSoon.setDate(expSoon.getDate() + 7);

    const totalTowers = await Tower.countDocuments({});
    const onlineTowers = await Tower.countDocuments({ isOnline: true });
    const offlineTowers = await Tower.countDocuments({ isOnline: false });

    const expiringSoonCount = await Tower.countDocuments({
      planExpiresAt: { $gte: now, $lte: expSoon },
    });

    const unreadAlertsCount = await Alert.countDocuments({ isRead: false });

    return res.json({
      success: true,
      totalTowers,
      onlineTowers,
      offlineTowers,
      expiringSoonCount,
      unreadAlertsCount,
    });
  } catch (err) {
    console.error("Admin overview error:", err);
    return res.status(500).json({
      success: false,
      message: "Failed to load admin overview",
      error: err.message,
    });
  }
};

/**
 * ✅ ADMIN: Get all towers (with owner + farm + pump + latest reading + health + expiry)
 * GET /api/admin/towers
 * Query filters (optional):
 *  - status=online|offline
 *  - expiring=7d|15d|30d
 *  - search=code|name|mobile|email
 */
export const getAllTowersAdmin = async (req, res) => {
  try {
    const { status, expiring, search } = req.query;

    const towerFilter = {};

    // ✅ tower online/offline filter
    if (status === "online") towerFilter.isOnline = true;
    if (status === "offline") towerFilter.isOnline = false;

    // ✅ expiry filter (expiring soon)
    if (expiring) {
      const now = new Date();
      const daysMap = { "7d": 7, "15d": 15, "30d": 30 };
      const days = daysMap[expiring];

      if (days) {
        const end = new Date(now);
        end.setDate(end.getDate() + days);
        towerFilter.planExpiresAt = { $gte: now, $lte: end };
      }
    }

    // ✅ Aggregation to join Farm + Owner + latestReading + pump
    const pipeline = [];

    pipeline.push({ $match: towerFilter });

    // Join farm
    pipeline.push({
      $lookup: {
        from: "farms",
        localField: "farmId",
        foreignField: "_id",
        as: "farm",
      },
    });
    pipeline.push({
      $unwind: { path: "$farm", preserveNullAndEmptyArrays: true },
    });

    // Join owner
    pipeline.push({
      $lookup: {
        from: "users",
        localField: "farm.userId",
        foreignField: "_id",
        as: "owner",
      },
    });
    pipeline.push({
      $unwind: { path: "$owner", preserveNullAndEmptyArrays: true },
    });

    // Latest reading
    pipeline.push({
      $lookup: {
        from: "sensorreadings",
        let: { towerId: "$_id" },
        pipeline: [
          { $match: { $expr: { $eq: ["$towerId", "$$towerId"] } } },
          { $sort: { recordedAt: -1 } },
          { $limit: 1 },
        ],
        as: "latestReading",
      },
    });
    pipeline.push({
      $addFields: {
        latestReading: { $arrayElemAt: ["$latestReading", 0] },
      },
    });

    // Pump
    pipeline.push({
      $lookup: {
        from: "pumpcontrollers",
        localField: "_id",
        foreignField: "towerId",
        as: "pump",
      },
    });
    pipeline.push({
      $addFields: {
        pump: { $arrayElemAt: ["$pump", 0] },
      },
    });

    // Search filter
    if (search && search.trim()) {
      const s = search.trim();
      pipeline.push({
        $match: {
          $or: [
            { name: { $regex: s, $options: "i" } },
            { code: { $regex: s, $options: "i" } },
            { "farm.name": { $regex: s, $options: "i" } },
            { "owner.name": { $regex: s, $options: "i" } },
            { "owner.email": { $regex: s, $options: "i" } },
            { "owner.mobile": { $regex: s, $options: "i" } },
          ],
        },
      });
    }

    pipeline.push({
      $project: {
        _id: 1,
        name: 1,
        code: 1,
        farmId: 1,

        isOnline: 1,
        lastSeenAt: 1,

        planExpiresAt: 1,
        isActive: 1,

        createdAt: 1,
        updatedAt: 1,

        farm: { _id: 1, name: 1 },
        owner: { _id: 1, name: 1, email: 1, mobile: 1 },

        pump: { _id: 1, mode: 1, isOn: 1, updatedAt: 1 },
        latestReading: 1,
      },
    });

    pipeline.push({ $sort: { updatedAt: -1 } });

    const towers = await Tower.aggregate(pipeline);

    return res.json({
      success: true,
      count: towers.length,
      towers,
    });
  } catch (err) {
    console.error("Admin getAllTowers error:", err);
    return res.status(500).json({
      success: false,
      message: "Failed to fetch towers",
      error: err.message,
    });
  }
};

/**
 * ✅ ADMIN: Tower details when clicking on a tower
 * GET /api/admin/towers/:towerId
 */
export const getTowerDetailsAdmin = async (req, res) => {
  try {
    const { towerId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(towerId)) {
      return res.status(400).json({ success: false, message: "Invalid towerId" });
    }

    const tower = await Tower.findById(towerId).lean();
    if (!tower) {
      return res.status(404).json({ success: false, message: "Tower not found" });
    }

    const farm = await Farm.findById(tower.farmId).lean();
    const owner = farm
      ? await User.findById(farm.userId).select("-password").lean()
      : null;

    const pump = await PumpController.findOne({ towerId: tower._id }).lean();

    const latestReading = await SensorReading.findOne({ towerId: tower._id })
      .sort({ recordedAt: -1 })
      .lean();

    const unreadAlertsCount = await Alert.countDocuments({
      towerId: tower._id,
      isRead: false,
    });

    const recentAlerts = await Alert.find({ towerId: tower._id })
      .sort({ createdAt: -1 })
      .limit(20)
      .lean();

    const recentPumpLogs = await PumpLog.find({ towerId: tower._id })
      .sort({ createdAt: -1 })
      .limit(20)
      .lean();

    return res.json({
      success: true,
      tower,
      farm,
      owner,
      pump,
      latestReading,
      unreadAlertsCount,
      recentAlerts,
      recentPumpLogs,
    });
  } catch (err) {
    console.error("Admin getTowerDetails error:", err);
    return res.status(500).json({
      success: false,
      message: "Failed to fetch tower details",
      error: err.message,
    });
  }
};

/**
 * ✅ ADMIN: Update tower expiry date
 * PATCH /api/admin/towers/:towerId/expiry
 * Body: { planExpiresAt: "2026-03-01T00:00:00.000Z" }
 */
export const updateTowerExpiryAdmin = async (req, res) => {
  try {
    const { towerId } = req.params;
    const { planExpiresAt } = req.body;

    if (!mongoose.Types.ObjectId.isValid(towerId)) {
      return res.status(400).json({ success: false, message: "Invalid towerId" });
    }

    if (!planExpiresAt) {
      return res.status(400).json({ success: false, message: "planExpiresAt is required" });
    }

    const expiry = new Date(planExpiresAt);
    if (isNaN(expiry.getTime())) {
      return res.status(400).json({ success: false, message: "Invalid planExpiresAt date" });
    }

    const updated = await Tower.findByIdAndUpdate(
      towerId,
      { planExpiresAt: expiry },
      { new: true }
    );

    if (!updated) {
      return res.status(404).json({ success: false, message: "Tower not found" });
    }

    return res.json({
      success: true,
      message: "Tower expiry updated successfully",
      tower: updated,
    });
  } catch (err) {
    console.error("Admin update expiry error:", err);
    return res.status(500).json({
      success: false,
      message: "Failed to update expiry",
      error: err.message,
    });
  }
};

/**
 * ✅ ADMIN: Activate/Deactivate tower
 * PATCH /api/admin/towers/:towerId/status
 * Body: { isActive: true/false }
 */
export const updateTowerActiveStatusAdmin = async (req, res) => {
  try {
    const { towerId } = req.params;
    const { isActive } = req.body;

    if (!mongoose.Types.ObjectId.isValid(towerId)) {
      return res.status(400).json({ success: false, message: "Invalid towerId" });
    }

    if (typeof isActive !== "boolean") {
      return res.status(400).json({ success: false, message: "isActive must be boolean" });
    }

    const updated = await Tower.findByIdAndUpdate(
      towerId,
      { isActive },
      { new: true }
    );

    if (!updated) {
      return res.status(404).json({ success: false, message: "Tower not found" });
    }

    return res.json({
      success: true,
      message: `Tower ${isActive ? "activated" : "deactivated"} successfully`,
      tower: updated,
    });
  } catch (err) {
    console.error("Admin update status error:", err);
    return res.status(500).json({
      success: false,
      message: "Failed to update tower status",
      error: err.message,
    });
  }
};
