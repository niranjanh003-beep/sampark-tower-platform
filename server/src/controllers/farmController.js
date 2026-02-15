import Farm from "../models/Farm.js";

// POST /api/farms
export const createFarm = async (req, res) => {
  try {
    const ownerId = req.user._id;

    const {
      farmName,
      location,
      crop,
      soilType,
      irrigationType,
      area
    } = req.body;

    if (!farmName || !location) {
      return res
        .status(400)
        .json({ message: "Farm name and location are required" });
    }

    const farm = await Farm.create({
      farmName,
      location,
      crop,
      soilType,
      irrigationType,
      area,
      ownerId
    });

    res.status(201).json({
      message: "Farm created successfully",
      farm
    });
  } catch (error) {
    console.error("Create Farm Error:", error);
    res.status(500).json({ message: "Internal server error" });
  }
};

// GET /api/farms/my
export const getMyFarms = async (req, res) => {
  try {
    const farms = await Farm.find({ ownerId: req.user._id });
    res.status(200).json({ farms });
  } catch (error) {
    res.status(500).json({ message: "Internal server error" });
  }
};
export const assignTowerToFarm = async (req, res) => {
  try {
    console.log("farmId:", req.params.farmId);
    console.log("towerId:", req.body.towerId);
    console.log("user:", req.user?._id);

    const { farmId } = req.params;
    const { towerId } = req.body;
    const userId = req.user._id;

    if (!towerId) {
      return res.status(400).json({
        message: "towerId is required",
      });
    }

    const farm = await Farm.findOne({
      _id: farmId,
      ownerId: userId,
    });

    if (!farm) {
      return res.status(404).json({
        message: "Farm not found or not authorized",
      });
    }

    farm.towerId = towerId;
    await farm.save();

    res.status(200).json({
      message: "Tower assigned to farm successfully",
      farm,
    });
  } catch (error) {
    console.error("Assign Tower Error:", error);
    res.status(500).json({ message: "Internal server error" });
  }
};
