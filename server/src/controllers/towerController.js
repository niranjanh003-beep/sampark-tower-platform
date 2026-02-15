import Tower from "../models/Tower.js";
import Farm from "../models/Farm.js";

// ===============================
// CREATE TOWER
// POST /api/towers
// ===============================
export const createTower = async (req, res) => {
  try {
    const { serialNumber, farmId, latitude, longitude } = req.body;

    if (!serialNumber || !farmId) {
      return res.status(400).json({
        message: "serialNumber and farmId are required",
      });
    }

    // 1️⃣ Check farm belongs to logged-in user
    const farm = await Farm.findOne({
  _id: farmId,
  ownerId: req.user._id,
});

    if (!farm) {
      return res.status(403).json({
        message: "Farm not found or not authorized",
      });
    }

    // 2️⃣ Create tower
    const tower = await Tower.create({
      serialNumber,
      farmId,
      location: {
        latitude,
        longitude,
      },
    });

    // 3️⃣ Attach tower to farm
    farm.towerId = tower._id;
    await farm.save();

    res.status(201).json({
      success: true,
      message: "Tower created and assigned to farm",
      data: tower,
    });
  } catch (error) {
    console.error("Create Tower Error:", error);

    if (error.code === 11000) {
      return res.status(400).json({
        message: "Tower with this serial number already exists",
      });
    }

    res.status(500).json({ message: "Internal server error" });
  }
};

// ===============================
// GET MY TOWERS
// GET /api/towers/my
// ===============================
export const getMyTowers = async (req, res) => {
  try {
    // 1️⃣ Get user farms
    const farms = await Farm.find({ ownerId: req.user._id }).select("_id");

    const farmIds = farms.map((f) => f._id);

    // 2️⃣ Get towers linked to those farms
    const towers = await Tower.find({
      farmId: { $in: farmIds },
    });

    res.json({
      success: true,
      count: towers.length,
      data: towers,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
