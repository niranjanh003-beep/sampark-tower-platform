import mongoose from "mongoose";

const { Schema } = mongoose;

const ActionSchema = new Schema(
  {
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

    message: {
      type: String,
      required: true,
      trim: true,
    },

    category: {
      type: String,
      enum: ["IRRIGATION", "DISEASE", "NUTRIENT", "WEATHER"],
      required: true,
    },

    severity: {
      type: String,
      enum: ["LOW", "MEDIUM", "HIGH"],
      required: true,
    },

    isRead: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
    versionKey: false,
  }
);

export default mongoose.model("Action", ActionSchema, "actions");
