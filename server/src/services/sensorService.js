import SensorReading from "../models/SensorReading.js";
import Tower from "../models/Tower.js";
import Farm from "../models/Farm.js";
import { evaluateRules } from "./ruleEngine.js";

export async function ingestSensorData(payload) {
  const { towerId } = payload;

  if (!towerId) {
    throw new Error("towerId is required");
  }

  const tower = await Tower.findById(towerId);
  if (!tower) {
    throw new Error("Tower not found");
  }

  if (!tower.farmId) {
    throw new Error("Tower is not assigned to any farm");
  }

  const farm = await Farm.findById(tower.farmId);
  if (!farm) {
    throw new Error("Farm not found for this tower");
  }

  const reading = await SensorReading.create({
    ...payload,
    farmId: farm._id,
    towerId: tower._id,
  });

  await evaluateRules(reading);

  return reading;
}
