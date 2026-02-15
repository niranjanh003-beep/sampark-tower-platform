import mongoose from "mongoose";

const alertSchema = new mongoose.Schema(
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

    parameter: {
      type: String,
      required: true,
    },

    value: {
      type: Number,
      required: true,
    },

    severity: {
      type: String,
      enum: ["info", "warning", "critical"],
      default: "info",
    },

    message: {
      type: String,
      required: true,
    },

    isRead: {
      type: Boolean,
      default: false,
    },

    isResolved: {
      type: Boolean,
      default: false,
    },

    resolvedAt: Date,
  },
  { timestamps: true }
);

export default mongoose.model("Alert", alertSchema);
