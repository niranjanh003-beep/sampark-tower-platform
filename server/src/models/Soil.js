import mongoose from "mongoose";

const { Schema } = mongoose;

const SoilReadingSchema = new Schema(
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

    // 🌱 Soil Sensors (Sampark Tower)

    soilMoisture: {
      type: Number,
      required: true,
      min: [0, "Soil moisture cannot be negative"],
      max: [100, "Soil moisture cannot exceed 100%"],
    }, // %

    soilTemperature: {
      type: Number,
      required: true,
      min: [-10, "Soil temperature too low"],
      max: [70, "Soil temperature too high"],
    }, // °C

    soilPH: {
      type: Number,
      required: true,
      min: [3.5, "Soil pH too acidic"],
      max: [9.5, "Soil pH too alkaline"],
    },

    soilEC: {
      type: Number,
      required: true,
      min: [0, "EC cannot be negative"],
      max: [10, "EC exceeds safe agricultural range"],
    }, // dS/m

    nitrogen: {
      type: Number,
      required: true,
      min: [0, "Nitrogen cannot be negative"],
      max: [500, "Nitrogen value too high"],
    }, // kg/ha (or ppm based on calibration)

    phosphorus: {
      type: Number,
      required: true,
      min: [0, "Phosphorus cannot be negative"],
      max: [300, "Phosphorus value too high"],
    },

    potassium: {
      type: Number,
      required: true,
      min: [0, "Potassium cannot be negative"],
      max: [600, "Potassium value too high"],
    },

    organicCarbon: {
      type: Number,
      min: [0, "Organic carbon cannot be negative"],
      max: [5, "Organic carbon unusually high"],
    }, // %

    // 🕒 Metadata
    recordedAt: {
      type: Date,
      default: Date.now,
      index: true,
    },

    source: {
      type: String,
      enum: ["sensor", "manual", "lab"],
      default: "sensor",
    },
  },
  {
    timestamps: true,
    versionKey: false,
  }
);

// 📈 Compound index for fast queries
//SoilReadingSchema.index({ farmId: 1, recordedAt: -1 });

export default mongoose.model("SoilReading", SoilReadingSchema);
