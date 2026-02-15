import mongoose from "mongoose";

const { Schema } = mongoose;

const TimeSlotSchema = new Schema(
  {
    startTime: { type: String, required: true }, // "06:00"
    endTime: { type: String, required: true },   // "06:30"
  },
  { _id: false }
);

const PumpScheduleSchema = new Schema(
  {
    pumpId: {
      type: Schema.Types.ObjectId,
      ref: "PumpController",
      required: true,
      unique: true,
    },

    enabled: {
      type: Boolean,
      default: false,
    },

    schedule: {
      MONDAY: [TimeSlotSchema],
      TUESDAY: [TimeSlotSchema],
      WEDNESDAY: [TimeSlotSchema],
      THURSDAY: [TimeSlotSchema],
      FRIDAY: [TimeSlotSchema],
      SATURDAY: [TimeSlotSchema],
      SUNDAY: [TimeSlotSchema],
    },
  },
  {
    timestamps: true,
    versionKey: false,
  }
);

export default mongoose.model("PumpSchedule", PumpScheduleSchema);
