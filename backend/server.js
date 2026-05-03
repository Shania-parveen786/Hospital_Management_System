import app from "./app.js";
import cloudinary from "cloudinary";
import { createServer } from "http";
import { Server as SocketIOServer } from "socket.io";
import { v4 as uuidv4 } from "uuid";

cloudinary.v2.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

const port = process.env.PORT || 4000;
const httpServer = createServer(app);

const allowedOrigins = [
  process.env.FRONTEND_URL_ONE,
  process.env.FRONTEND_URL_TWO,
].filter(Boolean);

const io = new SocketIOServer(httpServer, {
  cors: {
    origin: allowedOrigins.length > 0 ? allowedOrigins : "*",
    methods: ["GET", "POST"],
    credentials: true,
  },
});

const userIdToSocketId = new Map();
const socketIdToUserId = new Map();

io.on("connection", (socket) => {
  console.log(`🔌 Socket connected: ${socket.id}`);

  // Client should emit: register { userId, role }
  socket.on("register", ({ userId, role }) => {
    console.log(`📝 User registered: ${userId} with role: ${role}`);
    if (!userId) return;
    userIdToSocketId.set(userId, socket.id);
    socketIdToUserId.set(socket.id, userId);
    socket.join(`user:${userId}`);
    if (role) socket.join(`role:${role}`);
    console.log(`✅ User ${userId} joined rooms: user:${userId}, role:${role}`);
  });

  // Notifications: notify a specific user or a role
  // { toUserId?, toRole?, notification }
  socket.on("notify", ({ toUserId, toRole, notification }) => {
    console.log(`🔔 Notification sent:`, { toUserId, toRole, notification });
    if (toUserId) {
      io.to(`user:${toUserId}`).emit("notification", { notification });
    } else if (toRole) {
      io.to(`role:${toRole}`).emit("notification", { notification });
    }
  });

  // Basic 1-1 chat
  // payload: { toUserId, message, fromUserId, metadata? }
  socket.on("chat:message", ({ toUserId, message, fromUserId, metadata }) => {
    console.log(`💬 Chat message:`, { toUserId, message, fromUserId });
    if (!toUserId || !message) return;
    io.to(`user:${toUserId}`).emit("chat:message", {
      message,
      fromUserId: fromUserId || socketIdToUserId.get(socket.id),
      metadata: metadata || null,
      sentAt: Date.now(),
    });
  });

  // WebRTC signaling for video consult
  // Initiate call: { toUserId, offer }
  socket.on("call:initiate", ({ toUserId, offer }) => {
    console.log(`📞 Call initiated:`, { toUserId });
    if (!toUserId || !offer) return;
    const callId = uuidv4();
    const fromUserId = socketIdToUserId.get(socket.id);
    io.to(`user:${toUserId}`).emit("call:offer", { callId, fromUserId, offer });
  });

  // Answer call: { toUserId, callId, answer }
  socket.on("call:answer", ({ toUserId, callId, answer }) => {
    console.log(`📞 Call answered:`, { toUserId, callId });
    if (!toUserId || !callId || !answer) return;
    const fromUserId = socketIdToUserId.get(socket.id);
    io.to(`user:${toUserId}`).emit("call:answer", { callId, fromUserId, answer });
  });

  // ICE candidate exchange: { toUserId, callId, candidate }
  socket.on("call:ice-candidate", ({ toUserId, callId, candidate }) => {
    if (!toUserId || !callId || !candidate) return;
    const fromUserId = socketIdToUserId.get(socket.id);
    io.to(`user:${toUserId}`).emit("call:ice-candidate", { callId, fromUserId, candidate });
  });

  // End call: { toUserId, callId }
  socket.on("call:end", ({ toUserId, callId }) => {
    console.log(`📞 Call ended:`, { toUserId, callId });
    if (!toUserId || !callId) return;
    const fromUserId = socketIdToUserId.get(socket.id);
    io.to(`user:${toUserId}`).emit("call:end", { callId, fromUserId });
  });

  socket.on("disconnect", () => {
    const userId = socketIdToUserId.get(socket.id);
    console.log(`🔌 Socket disconnected: ${socket.id}, userId: ${userId}`);
    if (userId) {
      userIdToSocketId.delete(userId);
      socketIdToUserId.delete(socket.id);
    }
  });
});

httpServer.listen(port, () => {
  console.log(`Server listening at port ${port}`);
});

console.log(`🚀 Socket.IO server initialized on port ${port}`);
