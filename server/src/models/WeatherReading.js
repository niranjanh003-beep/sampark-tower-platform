import mongoose from "mongoose";

const { Schema } = mongoose;

const WeatherReadingSchema = new Schema(
  {
    // 🔗 References
    farmId: {
      type: Schema.Types.ObjectId,
      ref: "Farm",
      required: [true, "Farm reference is required"],
      index: true,
    },

    towerId: {
      type: Schema.Types.ObjectId,
      ref: "Tower",
      required: [true, "Tower reference is required"],
      index: true,
    },

    // 🌦️ Weather Sensors (Sampark Tower)

    airTemperature: {
      type: Number,
      required: true,
      min: [-10, "Air temperature too low"],
      max: [60, "Air temperature too high"],
    }, // °C

    relativeHumidity: {
      type: Number,
      required: true,
      min: [0, "Humidity cannot be negative"],
      max: [100, "Humidity cannot exceed 100%"],
    }, // %

    rainfall: {
      type: Number,
      min: [0, "Rainfall cannot be negative"],
      max: [500, "Rainfall value unusually high"],
    }, // mm (tipping bucket)

    windSpeed: {
      type: Number,
      min: [0, "Wind speed cannot be negative"],
      max: [60, "Wind speed too high for field conditions"],
    }, // m/s

    windDirection: {
      type: Number,
      min: [0, "Wind direction cannot be negative"],
      max: [360, "Wind direction must be between 0–360"],
    }, // degrees

    barometricPressure: {
      type: Number,
      min: [850, "Pressure too low"],
      max: [1100, "Pressure too high"],
    }, // hPa (BME680)

    // 🧪 Derived / Advisory Flags (optional, server-generated)
    sprayRisk: {
      type: String,
      enum: ["LOW", "MEDIUM", "HIGH"],
      default: "LOW",
    },

    diseaseFavourable: {
      type: Boolean,
      default: false,
    },

    // 🕒 Metadata
    recordedAt: {
      type: Date,
      default: Date.now,
      index: true,
    },

    source: {
      type: String,
      enum: ["sensor", "manual", "forecast"],
      default: "sensor",
    },
  },
  {
    timestamps: true,
    versionKey: false,
  }
);

// 📈 Indexes for fast time-series queries
//WeatherReadingSchema.index({ farmId: 1, recordedAt: -1 });
//WeatherReadingSchema.index({ towerId: 1, recordedAt: -1 });

export default mongoose.model(
  "WeatherReading",
  WeatherReadingSchema
);
