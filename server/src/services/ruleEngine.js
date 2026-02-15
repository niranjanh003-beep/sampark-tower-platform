import Alert from "../models/Alert.js";
import { SENSOR_THRESHOLDS } from "../utils/sensorThresholds.js";

export const evaluateRules = async (reading) => {
  const alerts = [];

  for (const parameter in SENSOR_THRESHOLDS) {
    const value = reading[parameter];
    if (value === undefined) continue;

    const { min, max, preferred } = SENSOR_THRESHOLDS[parameter];

    let severity = null;
    let message = null;

    if (value < min) {
      severity = "critical";
      message = `${parameter} is too low (${value})`;
    } else if (value > max) {
      severity = "critical";
      message = `${parameter} is too high (${value})`;
    } else if (value !== preferred) {
      severity = "warning";
      message = `${parameter} is outside optimal range (${value})`;
    }

    if (severity) {
      alerts.push({
        farmId: reading.farmId,
        towerId: reading.towerId,
        parameter,
        value,
        severity,
        message,
      });
    }
  }

  if (alerts.length > 0) {
    await Alert.insertMany(alerts);
  }
};
