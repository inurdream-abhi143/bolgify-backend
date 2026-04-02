import mongoose, { Schema } from "mongoose";

const activityLogSchema = new Schema(
  {
    User: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
    },
    blog: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Blog",
    },
    action: {
      type: String,
      required: true,
    },
    targetType: {
      type: String,
    },
  },
  { timestamps: true }
);

// Check if the model already exists, otherwise create it
const ActivityLog =
  mongoose.models.ActivityLog ||
  mongoose.model("ActivityLog", activityLogSchema);

export default ActivityLog;
