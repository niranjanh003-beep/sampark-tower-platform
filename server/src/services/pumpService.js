import PumpController from "../models/PumpController.js";
import PumpLog from "../models/PumpLog.js";

export async function turnPumpOn(pumpId) {
  const pump = await PumpController.findById(pumpId);
  if (!pump) throw new Error("Pump not found");
  if (pump.status === "ON") throw new Error("Pump already ON");

  const log = await PumpLog.create({
    pumpId: pump._id,
    farmId: pump.farmId,
    towerId: pump.towerId,
    startedAt: new Date(),
    triggeredBy: "MANUAL",
  });

  pump.status = "ON";
  pump.lastOnAt = new Date();
  pump.currentLogId = log._id;

  await pump.save();
  return pump;
}

export async function turnPumpOff(pumpId) {
  const pump = await PumpController.findById(pumpId);
  if (!pump) throw new Error("Pump not found");
  if (pump.status === "OFF") throw new Error("Pump already OFF");

  const log = await PumpLog.findById(pump.currentLogId);
  if (log) {
    log.endedAt = new Date();
    log.durationMinutes = Math.ceil(
      (log.endedAt - log.startedAt) / 60000
    );
    await log.save();
  }

  pump.status = "OFF";
  pump.lastOffAt = new Date();
  pump.currentLogId = null;

  await pump.save();
  return pump;
}
