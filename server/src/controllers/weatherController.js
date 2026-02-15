import WeatherReading from "../models/WeatherReading.js";
import Farm from "../models/Farm.js";

export const ingestWeatherData = async (req, res) => {
  try {
    const {
      towerId,
      airTemperature,
      relativeHumidity,
      rainfall,
      windSpeed,
      windDirection,
      barometricPressure
    } = req.body;

    if (!towerId || airTemperature == null || relativeHumidity == null) {
      return res.status(400).json({
        message: "towerId, airTemperature and relativeHumidity are required"
      });
    }

    const farm = await Farm.findOne({ towerId });
    if (!farm) {
      return res.status(404).json({ message: "No farm linked to this tower" });
    }

    const weather = await WeatherReading.create({
      towerId,
      farmId: farm._id,
      airTemperature,
      relativeHumidity,
      rainfall,
      windSpeed,
      windDirection,
      barometricPressure
    });

    res.status(201).json(weather);
  } catch (error) {
    console.error("Weather ingest error:", error);
    res.status(500).json({ message: "Internal server error" });
  }
};

export const getLatestWeatherForFarm = async (req, res) => {
  try {
    const { farmId } = req.params;

    const weather = await WeatherReading.findOne({ farmId })
      .sort({ recordedAt: -1 });

    if (!weather) {
      return res.status(404).json({ message: "No weather data found" });
    }

    res.json(weather);
  } catch (error) {
    res.status(500).json({ message: "Internal server error" });
  }
};
