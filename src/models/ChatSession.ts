import mongoose from "mongoose";

const messageSchema = new mongoose.Schema({
  role: {
    type: String,
    enum: ["user", "model"],
    required: true
  },
  content: String,
  timestamp: {
    type: Date,
    default: Date.now
  }
});

const chatSessionSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true
  },
  title: String,
  messages: [messageSchema]
}, { timestamps: true });

// Prevent model recompilation error in Next.js
export default mongoose.models.ChatSession || mongoose.model("ChatSession", chatSessionSchema, "chat_sessions");
