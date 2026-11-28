import mongoose from "mongoose";

const attendanceSchema = new mongoose.Schema(
  {
    employeeId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Employee",
    },
    fullName: {
      type: String,
      required: [true, "Full name is required"],
      trim: true,
    },
    status: {
      type: String,
      enum: ["Present", "Absent", "On Leave", "WFH"],
      default: "Present",
    },
    markedBy: {
      type: String,
      required: [true, "MarkedBy is required"],
    },
    date: {
      type: Date,
      default: () => new Date(),
    },
    checkInTime: { type: Date },
    checkOutTime: { type: Date },
    checkInPhoto: { type: String }, // Base64 face capture image
    checkOutPhoto: { type: String }, // Base64 face capture image
    checkInLocation: {
      lat: { type: Number },
      lng: { type: Number },
      address: { type: String },
      accuracy: { type: Number },
      source: { type: String }
    },
    checkOutLocation: {
      lat: { type: Number },
      lng: { type: Number },
      address: { type: String },
      accuracy: { type: Number },
      source: { type: String }
    }
  },
  { timestamps: true }
);

export default mongoose.model("Attendance", attendanceSchema);
