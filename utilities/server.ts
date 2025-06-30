import { io, Socket } from "socket.io-client";
import Toast from "react-native-toast-message"; // Import Toast
import K from "./constants";

let socket: Socket | null = null;

export function connectToSocket(token: string) {
  const apiURL = K.network.baseApiURL;

  // Construct the correct Socket.IO URL
  const socketURL = `${apiURL.replace("https", "wss")}/`; // Ensure the correct namespace is used

  // Initialize the Socket.IO client
  socket = io(socketURL, {
    transports: ["websocket"],
    query: { token },
  });

  socket.on("connect", () => {
    // console.log("Socket.IO connection established.");
  });

  socket.on("disconnect", () => {
    // console.log("Socket.IO connection closed.");
  });

  socket.on("pong", () => {
    // console.log("Pong received from server.");
  });

  socket.on("message", (data) => {
    // console.log("Message from server:", data);

    // Handle notification messages
    try {
      const parsedData = JSON.parse(data);
      if (parsedData.type === "notification" && parsedData.notification) {
        const { id, title, message } = parsedData.notification;

        // Show toast notification
        Toast.show({
          type: "info",
          text1: title || "Notification",
          text2: message || "You have a new notification.",
        });

        // Send back the notification ID to mark it as read
        if (socket && id) {
          socket.emit("notification read", { id });
          // console.log(`Notification ID ${id} marked as read.`);
        }
      }
    } catch (error) {
      console.error("Failed to parse server message:", error);
    }
  });

  socket.on("connect_error", (error) => {
    console.error("Socket.IO connection error:", error);
  });
}

export function disconnectSocket() {
  if (socket) {
    socket.disconnect();
    socket = null;
    // console.log("Socket.IO connection terminated.");
  }
}
