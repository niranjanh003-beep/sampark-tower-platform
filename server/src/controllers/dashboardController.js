import Farm from "../models/Farm.js";
import Tower from "../models/Tower.js";
import PumpController from "../models/PumpController.js";
import SensorReading from "../models/SensorReading.js";
import Alert from "../models/Alert.js";

export const getDashboardOverview = async (req, res) => {
  try {
    // ✅ My farms
    const farms = await Farm.find({ ownerId: req.user._id }).select("_id name");
    const farmIds = farms.map((f) => f._id);

    // ✅ My towers (only linked to my farms)
    const towers = await Tower.find({ farmId: { $in: farmIds } }).sort({
      createdAt: -1,
    });

    // ✅ Alerts count
    const unreadAlertsCount = await Alert.countDocuments({
      ownerId: req.user._id,
      isRead: false,
    });

    // ✅ Pumps ON count (only pumps inside my farms)
    const pumpsOnCount = await PumpController.countDocuments({
      farmId: { $in: farmIds },
      status: "ON",
    });

    // ✅ Towers details (latest reading + pump)
    const towerCards = [];

    for (const tower of towers) {
      const latestReading = await SensorReading.findOne({
        towerId: tower._id,
        ownerId: req.user._id,
      }).sort({ recordedAt: -1 });

      const pump = await PumpController.findOne({ towerId: tower._id });

      towerCards.push({
        towerId: tower._id,
        serialNumber: tower.serialNumber,
        farmId: tower.farmId,
        status: tower.status,
        isOnline: tower.isOnline,
        lastSeenAt: tower.lastSeenAt,
        latestReading,
        pump,
      });
    }

    res.json({
      success: true,
      data: {
        farmsCount: farms.length,
        towersCount: towers.length,
        pumpsOnCount,
        unreadAlertsCount,
        farms,
        towers: towerCards,
      },
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
