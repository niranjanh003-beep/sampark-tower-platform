import { ingestSensorData } from "../services/sensorService.js";

export const ingestSensorReading = async (req, res, next) => {
  try {
    const reading = await ingestSensorData(req.body);

    res.status(201).json({
      success: true,
      data: reading,
    });
  } catch (error) {
    res.status(400);
    next(error);
  }
};
