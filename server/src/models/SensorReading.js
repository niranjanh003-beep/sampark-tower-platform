import mongoose from "mongoose";

const sensorReadingSchema = new mongoose.Schema(
  {
    // ✅ For security (only owner can access readings)
    ownerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },

    farmId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Farm",
      required: true,
      index: true,
    },

    towerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Tower",
      required: true,
      index: true,
    },

    // 🌦 Weather & Micro-Climate
    airTemperature: Number,
    relativeHumidity: Number,
    rainfall: Number, // tipping bucket (mm)
    windSpeed: Number,
    windDirection: Number,
    barometricPressure: Number,

    // 🌱 Soil & Root Zone
    soilMoisture: Number,
    soilTemperature: Number,
    ph: Number,
    ec: Number,
    nitrogen: Number,
    phosphorus: Number,
    potassium: Number,
    soilOrganicCarbon: Number, // ✅ NEW (Soil Organic Carbon)

    // 🌿 Plant Health
    leafWetness: Number,

    // 🌱 Environment / Gas Sensors
    co2: Number,
    lightIntensity: Number,
    voc: Number, // ✅ NEW (BME680 VOC / Air quality)

    recordedAt: {
      type: Date,
      default: Date.now,
      index: true,
    },

    source: {
      type: String,
      enum: ["tower", "manual"],
      default: "tower",
    },
  },
  { timestamps: true }
);

// ✅ Fast query for latest reading per tower
sensorReadingSchema.index({ towerId: 1, recordedAt: -1 });
sensorReadingSchema.index({ farmId: 1, recordedAt: -1 });

export default mongoose.model("SensorReading", sensorReadingSchema);
