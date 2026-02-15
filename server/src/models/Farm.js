import mongoose from "mongoose";

const { Schema } = mongoose;

const FarmSchema = new Schema(
  {
    // 🔗 Ownership
    ownerId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: [true, "Farm owner is required"],
      index: true,
    },

    // 🌾 Farm Identity
    farmName: {
      type: String,
      required: [true, "Farm name is required"],
      trim: true,
      minlength: 2,
      maxlength: 100,
    },

    location: {
      village: { type: String, required: true, trim: true },
      taluk: { type: String, trim: true },
      district: { type: String, required: true, trim: true },
      state: { type: String, required: true, trim: true },
      latitude: {
        type: Number,
        min: -90,
        max: 90,
      },
      longitude: {
        type: Number,
        min: -180,
        max: 180,
      },
    },

    // 🌱 Crop Details
    crop: {
      type: String,
      required: true,
      enum: [
        "POMEGRANATE",
        "MANGO",
        "BANANA",
        "GRAPES",
        "COTTON",
        "SUGARCANE",
        "OTHER",
      ],
    },

    variety: {
      type: String,
      trim: true,
      maxlength: 50,
    },

    plantingYear: {
      type: Number,
      min: 1990,
      max: new Date().getFullYear(),
    },

    area: {
      value: {
        type: Number,
        required: true,
        min: [0.1, "Area too small"],
      },
      unit: {
        type: String,
        enum: ["ACRE", "HECTARE"],
        default: "ACRE",
      },
    },

    soilType: {
      type: String,
      enum: [
        "RED_SANDY",
        "BLACK_COTTON",
        "ALLUVIAL",
        "LATERITE",
        "LOAMY",
        "OTHER",
      ],
      required: true,
    },

    irrigationType: {
      type: String,
      enum: ["DRIP", "SPRINKLER", "FLOOD", "RAINFED"],
      required: true,
    },

    // 🧠 Agronomy Context
    organicPractice: {
      type: Boolean,
      default: false,
    },

    certification: {
      type: String,
      enum: ["NONE", "ORGANIC", "GLOBAL_GAP", "OTHER"],
      default: "NONE",
    },

    // 🗼 Sampark Tower Association
    towerId: {
      type: Schema.Types.ObjectId,
      ref: "Tower",
      index: true,
    },

    // ⚙️ Farm Status
    isActive: {
      type: Boolean,
      default: true,
    },

    createdBy: {
      type: String,
      enum: ["USER", "ADMIN", "SYSTEM"],
      default: "USER",
    },
  },
  {
    timestamps: true,
    versionKey: false,
  }
);

// 📈 Indexes
//FarmSchema.index({ ownerId: 1 });
//FarmSchema.index({ crop: 1, soilType: 1 });

export default mongoose.model("Farm", FarmSchema);
