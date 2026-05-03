import { io } from "socket.io-client";

let socketInstance = null;

export const getSocket = () => {
  if (!socketInstance) {
    socketInstance = io("http://localhost:5000", {
      withCredentials: true,
      transports: ["websocket"],
    });
  }
  return socketInstance;
};

export const registerUserOnSocket = (user) => {
  try {
    const socket = getSocket();
    if (user && user._id) {
      socket.emit("register", { userId: user._id, role: "patient" });
    }
  } catch {}
};


