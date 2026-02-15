import mongoose from "mongoose";
import Alert from "../models/Alert.js";
import Farm from "../models/Farm.js";

/**
 * GET /api/alerts/my
 * Get my alerts (latest first)
 * Query:
 *  - isRead=true/false
 *  - isResolved=true/false
 *  - limit=100
 */
export const getMyAlerts = async (req, res) => {
  try {
    const { isRead, isResolved, limit = 100 } = req.query;

    const query = { ownerId: req.user._id };

    if (typeof isRead !== "undefined") query.isRead = isRead === "true";
    if (typeof isResolved !== "undefined")
      query.isResolved = isResolved === "true";

    const alerts = await Alert.find(query)
      .sort({ createdAt: -1 })
      .limit(Number(limit));

    res.json({
      success: true,
      count: alerts.length,
      data: alerts,
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

/**
 * POST /api/alerts
 * (Optional Admin/Test API) Create alert manually
 */
export const createAlert = async (req, res) => {
  try {
    const { farmId, towerId, parameter, value, severity, message } = req.body;

    if (!farmId || !towerId || !parameter || typeof value === "undefined" || !message) {
      return res.status(400).json({ message: "Missing required fields" });
    }

    if (!mongoose.Types.ObjectId.isValid(farmId)) {
      return res.status(400).json({ message: "Invalid farmId" });
    }
    if (!mongoose.Types.ObjectId.isValid(towerId)) {
      return res.status(400).json({ message: "Invalid towerId" });
    }

    // ✅ verify farm belongs to logged-in user
    const farm = await Farm.findOne({ _id: farmId, ownerId: req.user._id });
    if (!farm) {
      return res.status(403).json({ message: "Farm not found or unauthorized" });
    }

    const alert = await Alert.create({
      ownerId: req.user._id,
      farmId,
      towerId,
      parameter,
      value,
      severity: severity || "info",
      message,
      isRead: false,
      isResolved: false,
    });

    res.status(201).json({ success: true, data: alert });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

/**
 * PATCH /api/alerts/:alertId/read
 */
export const markAlertRead = async (req, res) => {
  try {
    const { alertId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(alertId)) {
      return res.status(400).json({ message: "Invalid alertId" });
    }

    const alert = await Alert.findOneAndUpdate(
      { _id: alertId, ownerId: req.user._id },
      { isRead: true },
      { new: true }
    );

    if (!alert) {
      return res.status(404).json({ message: "Alert not found" });
    }

    res.json({ success: true, data: alert });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

/**
 * PATCH /api/alerts/:alertId/resolve
 */
export const resolveAlert = async (req, res) => {
  try {
    const { alertId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(alertId)) {
      return res.status(400).json({ message: "Invalid alertId" });
    }

    const alert = await Alert.findOneAndUpdate(
      { _id: alertId, ownerId: req.user._id },
      { isResolved: true, resolvedAt: new Date() },
      { new: true }
    );

    if (!alert) {
      return res.status(404).json({ message: "Alert not found" });
    }

    res.json({ success: true, data: alert });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

/**
 * DELETE /api/alerts/:alertId
 */
export const deleteAlert = async (req, res) => {
  try {
    const { alertId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(alertId)) {
      return res.status(400).json({ message: "Invalid alertId" });
    }

    const deleted = await Alert.findOneAndDelete({
      _id: alertId,
      ownerId: req.user._id,
    });

    if (!deleted) {
      return res.status(404).json({ message: "Alert not found" });
    }

    res.json({ success: true, message: "Alert deleted" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
