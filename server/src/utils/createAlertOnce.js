import Alert from "../models/Alert.js";

export const createAlertOnce = async ({
  ownerId,
  farmId,
  towerId,
  parameter,
  value,
  severity = "info",
  message,
  dedupMinutes = 30,
}) => {
  const since = new Date(Date.now() - dedupMinutes * 60 * 1000);

  // ✅ Find similar recent alert
  const exists = await Alert.findOne({
    ownerId,
    farmId,
    towerId,
    parameter,
    message,
    createdAt: { $gte: since },
  });

  if (exists) return null; // already exists recently

  const alert = await Alert.create({
    ownerId,
    farmId,
    towerId,
    parameter,
    value,
    severity,
    message,
    isRead: false,
    isResolved: false,
  });

  return alert;
};
