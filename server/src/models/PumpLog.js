import mongoose from "mongoose";

const { Schema } = mongoose;

const PumpLogSchema = new Schema(
  {
    pumpId: {
      type: Schema.Types.ObjectId,
      ref: "PumpController",
      required: true,
    },

    farmId: {
      type: Schema.Types.ObjectId,
      ref: "Farm",
      required: true,
    },

    towerId: {
      type: Schema.Types.ObjectId,
      ref: "Tower",
      required: true,
    },

    startedAt: {
      type: Date,
      required: true,
    },

    endedAt: Date,

    durationMinutes: Number,

    triggeredBy: {
      type: String,
      enum: ["MANUAL", "AUTO", "SCHEDULE"],
      required: true,
    },
  },
  { timestamps: true }
);

export default mongoose.model("PumpLog", PumpLogSchema);
