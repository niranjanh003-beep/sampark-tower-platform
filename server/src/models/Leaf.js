import mongoose from "mongoose";

const { Schema } = mongoose;

const PlantLeafReadingSchema = new Schema(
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

    // 🌿 Plant / Leaf Sensors (Sampark Tower)

    leafWetness: {
      type: Number,
      required: true,
      min: [0, "Leaf wetness cannot be negative"],
      max: [24, "Leaf wetness cannot exceed 24 hours"],
    }, // hours

    canopyTemperature: {
      type: Number,
      required: true,
      min: [-5, "Canopy temperature too low"],
      max: [60, "Canopy temperature too high"],
    }, // °C

    ambientTemperature: {
      type: Number,
      required: true,
      min: [-10, "Ambient temperature too low"],
      max: [60, "Ambient temperature too high"],
    }, // °C

    relativeHumidity: {
      type: Number,
      required: true,
      min: [0, "Humidity cannot be negative"],
      max: [100, "Humidity cannot exceed 100%"],
    }, // %

    lightIntensity: {
      type: Number,
      required: true,
      min: [0, "Light intensity cannot be negative"],
      max: [200000, "Light intensity exceeds expected range"],
    }, // lux

    co2: {
      type: Number,
      min: [200, "CO2 too low for open field"],
      max: [2000, "CO2 unusually high for open field"],
    }, // ppm

    // 🧪 Derived / Agronomy Flags (optional, server-generated)
    diseaseRisk: {
      type: String,
      enum: ["LOW", "MEDIUM", "HIGH"],
      default: "LOW",
    },

    stressType: {
      type: String,
      enum: ["NONE", "HEAT", "WATER", "DISEASE"],
      default: "NONE",
    },

    // 🕒 Metadata
    recordedAt: {
      type: Date,
      default: Date.now,
      index: true,
    },

    source: {
      type: String,
      enum: ["sensor", "manual"],
      default: "sensor",
    },
  },
  {
    timestamps: true,
    versionKey: false,
  }
);

// 📈 Indexes for fast agronomy queries
//PlantLeafReadingSchema.index({ farmId: 1, recordedAt: -1 });
PlantLeafReadingSchema.index({ towerId: 1, recordedAt: -1 });

export default mongoose.model(
  "PlantLeafReading",
  PlantLeafReadingSchema
);
