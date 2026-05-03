import { io } from "socket.io-client";

let socketInstance = null;

export const getSocket = () => {
  if (!socketInstance) {
    console.log("🔌 Creating new Socket.IO connection...");
    socketInstance = io("http://localhost:5000", {
      withCredentials: true,
      transports: ["websocket"],
    });
    
    socketInstance.on("connect", () => {
      console.log("✅ Dashboard Socket.IO connected:", socketInstance.id);
    });
    
    socketInstance.on("connect_error", (error) => {
      console.error("❌ Dashboard Socket.IO connection error:", error);
    });
    
    socketInstance.on("disconnect", (reason) => {
      console.log("🔌 Dashboard Socket.IO disconnected:", reason);
    });
  }
  return socketInstance;
};

export const registerUserOnSocket = (user) => {
  try {
    console.log("📝 Registering user on socket:", user);
    const socket = getSocket();
    if (user && user._id) {
      socket.emit("register", { userId: user._id, role: user.role.toLowerCase() });
      console.log("✅ User registered on socket with role:", user.role);
    } else {
      console.log("⚠️ No user ID found for socket registration");
    }
  } catch (error) {
    console.error("❌ Error registering user on socket:", error);
  }
};
