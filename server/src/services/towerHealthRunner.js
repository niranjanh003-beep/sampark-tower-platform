import cron from "node-cron";
import Tower from "../models/Tower.js";
import Farm from "../models/Farm.js";
import { createAlertOnce } from "../utils/createAlertOnce.js";

export const startTowerHealthRunner = () => {
  cron.schedule("*/5 * * * *", async () => {
    try {
      const now = new Date();
      const tenMinutesAgo = new Date(now.getTime() - 10 * 60 * 1000);

      // find towers not updated recently
      const towers = await Tower.find({
        status: "ACTIVE",
        $or: [
          { lastSeenAt: null },
          { lastSeenAt: { $lt: tenMinutesAgo } },
        ],
      });

      for (const tower of towers) {
        // mark offline
        if (tower.isOnline !== false) {
          tower.isOnline = false;
          await tower.save();
        }

        // get ownerId from farm
        const farm = await Farm.findById(tower.farmId).select("ownerId");
        if (!farm) continue;

        // create dedup alert (30 mins)
        await createAlertOnce({
          ownerId: farm.ownerId,
          farmId: tower.farmId,
          towerId: tower._id,
          parameter: "towerHealth",
          value: 0,
          severity: "critical",
          message: `Tower offline: No data received in last 10 minutes.`,
          dedupMinutes: 30,
        });
      }
    } catch (err) {
      console.log("❌ Tower Health Runner error:", err.message);
    }
  });

  console.log("✅ Tower Health Runner started (every 5 min)");
};
