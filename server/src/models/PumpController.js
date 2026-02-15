import mongoose from "mongoose";

const { Schema } = mongoose;

const PumpControllerSchema = new Schema(
  {
    farmId: {
      type: Schema.Types.ObjectId,
      ref: "Farm",
      required: true,
      index: true,
    },

    towerId: {
      type: Schema.Types.ObjectId,
      ref: "Tower",
      required: true,
      unique: true,
      index: true,
    },

    pumpName: {
      type: String,
      required: true,
    },

    pumpType: {
      type: String,
      enum: ["SUBMERSIBLE", "OPEN_WELL", "BOREWELL", "SURFACE"],
      required: true,
    },

    powerSource: {
      type: String,
      enum: ["ELECTRIC", "SOLAR", "DIESEL"],
      required: true,
    },

    status: {
      type: String,
      enum: ["ON", "OFF"],
      default: "OFF",
    },

    mode: {
      type: String,
      enum: ["MANUAL", "AUTO"],
      default: "MANUAL",
    },

    lastOnAt: Date,
    lastOffAt: Date,

    currentLogId: {
      type: Schema.Types.ObjectId,
      ref: "PumpLog",
    },
  },
  { timestamps: true }
);

export default mongoose.model("PumpController", PumpControllerSchema);
