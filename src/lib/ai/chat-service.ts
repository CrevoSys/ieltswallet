import dbConnect from "@/lib/db/dbConnect";
import ChatSession from "@/models/ChatSession";

export interface ChatMessage {
  role: "user" | "model";
  content: string;
  timestamp?: Date;
}

export async function saveMessage(userId: string, message: ChatMessage, sessionId?: string) {
  await dbConnect();
  
  if (sessionId) {
    return await ChatSession.findOneAndUpdate(
      { _id: sessionId, userId },
      { 
        $push: { messages: message },
        $set: { updatedAt: new Date() }
      },
      { new: true }
    );
  } else {
    // Create new session
    return await ChatSession.create({
      userId,
      title: message.content.substring(0, 50) + "...",
      messages: [message],
    });
  }
}

export async function getUserChatHistory(userId: string) {
  await dbConnect();
  // The sidebar only needs titles; messages are loaded per session via getSessionMessages.
  return await ChatSession.find({ userId })
    .select("-messages")
    .sort({ updatedAt: -1 })
    .limit(50)
    .lean();
}

export async function getSessionMessages(sessionId: string, userId: string) {
  await dbConnect();
  const session = await ChatSession.findOne({ 
    _id: sessionId,
    userId 
  }).lean();
  
  return session ? session.messages : [];
}

export async function syncSession(userId: string, messages: ChatMessage[], sessionId?: string) {
  await dbConnect();
  
  if (sessionId && sessionId !== 'new') {
    return await ChatSession.findOneAndUpdate(
      { _id: sessionId, userId },
      { 
        $set: { 
          messages: messages,
          updatedAt: new Date() 
        }
      },
      { new: true, upsert: true }
    );
  } else {
    // Create new session if it doesn't exist
    return await ChatSession.create({
      userId,
      title: messages[1]?.content?.substring(0, 50) + "..." || "New Chat",
      messages: messages,
    });
  }
}

export async function deleteChatSession(sessionId: string, userId: string) {
  await dbConnect();
  return await ChatSession.deleteOne({ _id: sessionId, userId });
}
