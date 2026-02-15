import mongoose from "mongoose";
import SensorReading from "../models/SensorReading.js";
import Farm from "../models/Farm.js";
import Tower from "../models/Tower.js";

/**
 * POST /api/readings
 * Tower pushes snapshot sensor values
 */
export const createReading = async (req, res) => {
  try {
    const { farmId, towerId, recordedAt, source = "tower", ...payload } =
      req.body;

    if (!farmId || !towerId) {
      return res.status(400).json({
        message: "farmId and towerId are required",
      });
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

    // ✅ verify tower belongs to this farm
    const tower = await Tower.findOne({ _id: towerId, farmId });
    if (!tower) {
      return res.status(404).json({ message: "Tower not found for this farm" });
    }

    const reading = await SensorReading.create({
      ownerId: req.user._id,
      farmId,
      towerId,
      ...payload,
      source,
      recordedAt: recordedAt ? new Date(recordedAt) : new Date(),
    });

    // ✅ update tower heartbeat
    await Tower.findByIdAndUpdate(towerId, {
      lastSeenAt: new Date(),
      isOnline: true,
    });

    res.status(201).json({
      success: true,
      data: reading,
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

/**
 * GET /api/readings/tower/:towerId/latest
 * Get latest reading for a tower
 */
export const getLatestTowerReading = async (req, res) => {
  try {
    const { towerId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(towerId)) {
      return res.status(400).json({ message: "Invalid towerId" });
    }

    const latest = await SensorReading.findOne({
      towerId,
      ownerId: req.user._id,
    }).sort({ recordedAt: -1 });

    if (!latest) {
      return res.status(404).json({ message: "No readings found" });
    }

    res.json({
      success: true,
      data: latest,
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

/**
 * GET /api/readings/tower/:towerId
 * Get readings history (raw data)
 * Query params: from, to, limit
 */
export const getTowerReadings = async (req, res) => {
  try {
    const { towerId } = req.params;
    const { from, to, limit = 200 } = req.query;

    if (!mongoose.Types.ObjectId.isValid(towerId)) {
      return res.status(400).json({ message: "Invalid towerId" });
    }

    const query = {
      towerId,
      ownerId: req.user._id,
    };

    if (from || to) {
      query.recordedAt = {};
      if (from) query.recordedAt.$gte = new Date(from);
      if (to) query.recordedAt.$lte = new Date(to);
    }

    const readings = await SensorReading.find(query)
      .sort({ recordedAt: -1 })
      .limit(Number(limit));

    res.json({
      success: true,
      count: readings.length,
      data: readings,
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

/**
 * ✅ NEW
 * GET /api/readings/tower/:towerId/history
 * Used for farmer graphs: 24h / 3d / 7d / 15d / 30d
 * Query: metric=ph&range=24h
 */
export const getTowerMetricHistory = async (req, res) => {
  try {
    const { towerId } = req.params;
    const { metric, range = "24h", limit = 500 } = req.query;

    if (!mongoose.Types.ObjectId.isValid(towerId)) {
      return res.status(400).json({ message: "Invalid towerId" });
    }

    if (!metric) {
      return res.status(400).json({
        message: "metric query param is required (example: metric=ph)",
      });
    }

    // ✅ allow only valid metrics to avoid hacking/invalid fields
    const allowedMetrics = [
      "airTemperature",
      "relativeHumidity",
      "rainfall",
      "windSpeed",
      "windDirection",
      "barometricPressure",
      "soilMoisture",
      "soilTemperature",
      "ph",
      "ec",
      "nitrogen",
      "phosphorus",
      "potassium",
      "soilOrganicCarbon",
      "leafWetness",
      "co2",
      "lightIntensity",
      "voc",
    ];

    if (!allowedMetrics.includes(metric)) {
      return res.status(400).json({
        message: `Invalid metric. Allowed: ${allowedMetrics.join(", ")}`,
      });
    }

    // ✅ range → from date
    const now = new Date();
    let fromDate = new Date(now.getTime() - 24 * 60 * 60 * 1000); // default 24h

    if (range === "24h") fromDate = new Date(now.getTime() - 24 * 60 * 60 * 1000);
    else if (range === "3d") fromDate = new Date(now.getTime() - 3 * 24 * 60 * 60 * 1000);
    else if (range === "7d") fromDate = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
    else if (range === "15d") fromDate = new Date(now.getTime() - 15 * 24 * 60 * 60 * 1000);
    else if (range === "30d") fromDate = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
    else {
      return res.status(400).json({
        message: "Invalid range. Use: 24h, 3d, 7d, 15d, 30d",
      });
    }

    // ✅ get history points
    const readings = await SensorReading.find({
      towerId,
      ownerId: req.user._id,
      recordedAt: { $gte: fromDate, $lte: now },
      [metric]: { $ne: null },
    })
      .select(`recordedAt ${metric}`)
      .sort({ recordedAt: 1 })
      .limit(Number(limit));

    const points = readings.map((r) => ({
      recordedAt: r.recordedAt,
      value: r[metric],
    }));

    res.json({
      success: true,
      metric,
      range,
      count: points.length,
      data: points,
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

/**
 * GET /api/readings/farm/:farmId/latest
 * Latest reading per tower in a farm
 */
export const getFarmLatestReadings = async (req, res) => {
  try {
    const { farmId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(farmId)) {
      return res.status(400).json({ message: "Invalid farmId" });
    }

    // ✅ Verify farm belongs to logged-in user
    const farm = await Farm.findOne({ _id: farmId, ownerId: req.user._id });
    if (!farm) {
      return res.status(403).json({ message: "Farm not found or unauthorized" });
    }

    const latestPerTower = await SensorReading.aggregate([
      {
        $match: {
          farmId: new mongoose.Types.ObjectId(farmId),
          ownerId: new mongoose.Types.ObjectId(req.user._id),
        },
      },
      { $sort: { recordedAt: -1 } },
      {
        $group: {
          _id: "$towerId",
          latest: { $first: "$$ROOT" },
        },
      },
      { $replaceRoot: { newRoot: "$latest" } },
      { $sort: { recordedAt: -1 } },
    ]);

    res.json({
      success: true,
      count: latestPerTower.length,
      data: latestPerTower,
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
