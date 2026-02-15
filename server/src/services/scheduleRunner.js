import cron from "node-cron";
import PumpSchedule from "../models/PumpSchedule.js";
import PumpController from "../models/PumpController.js";
import PumpLog from "../models/PumpLog.js";

const DAYS = ["SUNDAY","MONDAY","TUESDAY","WEDNESDAY","THURSDAY","FRIDAY","SATURDAY"];

const getCurrentTimeHHMM = () => {
  const now = new Date();
  const hh = String(now.getHours()).padStart(2, "0");
  const mm = String(now.getMinutes()).padStart(2, "0");
  return `${hh}:${mm}`;
};

export const startScheduleRunner = () => {
  // ✅ Runs every minute
  cron.schedule("* * * * *", async () => {
    try {
      const now = new Date();
      const day = DAYS[now.getDay()];
      const currentTime = getCurrentTimeHHMM();

      const schedules = await PumpSchedule.find({ enabled: true });

      for (const sched of schedules) {
        const pump = await PumpController.findById(sched.pumpId);
        if (!pump) continue;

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
        }
      }
    } catch (err) {
      console.log("❌ Schedule Runner error:", err.message);
    }
  });

  console.log("✅ PumpSchedule runner started (every 1 min)");
};
