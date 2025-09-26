import mongoose, { Schema } from "mongoose";

const taskSchema = new Schema(
  {
    title: { type: String, required: true },
    date: { type: Date, default: new Date() },
    endDate: { type: Date, required: true },
    priority: {
      type: String,
      default: "normal",
      enum: ["high", "medium", "normal", "low"],
    },
    stage: {
      type: String,
      default: "todo",
      enum: ["todo", "in progress", "completed"],
    },
    category: { 
      type: String,
       default: "",
       enum: ["construction", "design", "events", "marketing", "business",
         "infrastructure", "startup", "social media", "others"], },
    
    description: { type: String, default: "" },
    activities: [
      {
        type: {
          type: String,
          default: "assigned",
          enum: [
            "assigned",
            "started",
            "in progress",
            "bug",
            "completed",
            "commented",
          ],
        },
        activity: String,
        date: { type: Date, default: new Date() },
        by: { type: Schema.Types.ObjectId, ref: "User" },
      },
    ],
    subTasks: [
      {
        title: String,
        date: Date,
        endDate: Date,
        tag: String,
        status: {
          type: String,
          default: "in progress",
          enum: ["in progress", "done"], 
        },
        difficulty: {
          type: String,                             // Difficulty field
          enum: ["low", "medium", "high"],          // Possible difficulty levels: low, medium, high
          required: true,                           // Mark it as required, if necessary
        },
        team: [{ type: Schema.Types.ObjectId, ref: "User", required: true }], // Added team to subTasks
      },
    ],

    assets: [String],
    team: [{ type: Schema.Types.ObjectId, ref: "User" }],
    isTrashed: { type: Boolean, default: false },
    createdBy: { type: Schema.Types.ObjectId, ref: "User", required: true },
  },
  { timestamps: true }
);

const Task = mongoose.model("Task", taskSchema);

export default Task;
