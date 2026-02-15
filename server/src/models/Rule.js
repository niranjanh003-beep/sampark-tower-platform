import mongoose from "mongoose";

const ruleSchema = new mongoose.Schema(
  {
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

    pumpId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Pump",
      required: true,
      index: true,
    },

    ruleName: {
      type: String,
      required: true,
      default: "Auto Irrigation Rule",
    },

    // ✅ rule enabled/disabled
    isEnabled: {
      type: Boolean,
      default: true,
    },

    // ✅ conditions (thresholds)
    moistureLow: {
      type: Number,
      required: true,
      default: 20,
    },

    moistureHigh: {
      type: Number,
      required: true,
      default: 30,
    },

    // ✅ safety
    cooldownMinutes: {
      type: Number,
      default: 10,
    },

    // ✅ stop irrigation if rainfall detected
    rainfallStopThreshold: {
      type: Number,
      default: 0, // >0 means rainfall detected
    },
  },
  { timestamps: true }
);

export default mongoose.model("Rule", ruleSchema);
