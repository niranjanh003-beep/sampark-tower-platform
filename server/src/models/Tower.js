import mongoose from "mongoose";

const { Schema } = mongoose;

const TowerSchema = new Schema(
  {
    serialNumber: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },

    // 🔗 Must be linked to a farm
    farmId: {
      type: Schema.Types.ObjectId,
      ref: "Farm",
      required: true,
      index: true,
    },

    location: {
      latitude: { type: Number },
      longitude: { type: Number },
    },

    status: {
      type: String,
      enum: ["ACTIVE", "INACTIVE", "MAINTENANCE"],
      default: "ACTIVE",
    },

    installedAt: {
      type: Date,
      default: Date.now,
    },

    // ✅ tower health tracking
    lastSeenAt: {
      type: Date,
      default: null,
      index: true,
    },

    isOnline: {
      type: Boolean,
      default: false,
      index: true,
    },

    // ✅ Admin Subscription / Expiry control
    planExpiresAt: {
      type: Date,
      default: null,
      index: true,
    },

    // ✅ Admin can disable tower access
    isActive: {
      type: Boolean,
      default: true,
      index: true,
    },
  },
  {
    timestamps: true,
    versionKey: false,
  }
);

export default mongoose.model("Tower", TowerSchema);
