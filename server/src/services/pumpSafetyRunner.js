import cron from "node-cron";
import PumpController from "../models/PumpController.js";
import { createAlertOnce } from "../utils/createAlertOnce.js";

export const startPumpSafetyRunner = () => {
  // ✅ every 5 minutes
  cron.schedule("*/5 * * * *", async () => {
    try {
      const pumpsOn = await PumpController.find({ status: "ON" });

      for (const pump of pumpsOn) {
        // if lastOnAt missing skip
        if (!pump.lastOnAt) continue;

        const runningMinutes = Math.floor(
          (Date.now() - new Date(pump.lastOnAt).getTime()) / 60000
        );

        // ✅ alert if running more than 60 mins
        if (runningMinutes >= 60) {
          await createAlertOnce({
            ownerId: pump.ownerId, // ⚠️ check below
            farmId: pump.farmId,
            towerId: pump.towerId,
            parameter: "pumpRuntime",
            value: runningMinutes,
            severity: "critical",
            message: `Pump running too long (${runningMinutes} mins). Please check motor / water availability.`,
            dedupMinutes: 30,
          });
        }
      }
    } catch (err) {
      console.log("❌ Pump Safety Runner error:", err.message);
    }
  });

  console.log("✅ Pump Safety runner started (every 5 min)");
};
