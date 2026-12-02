import Message from "../models/messageModel.js";
import Chat from "../models/chatModel.js";
import User from "../models/userModel.js";

const configureSocket = (io) => {
    io.on("connection", (socket) => {
        console.log(`Socket connected: ${socket.id}`);

        // 1. User setup: maps the socket to the specific user ID and sets status to online
        socket.on("setup", async (userData) => {
            socket.join(userData._id);
            try {
                await User.findByIdAndUpdate(userData._id, { isOnline: true });
                socket.broadcast.emit("user_online", userData._id);
            } catch (error) {
                console.log("Error updating online status:", error.message);
            }
            socket.emit("connected");
        });

        // 2. Joining a specific chat room (1-on-1 or group)
        socket.on("join_chat", (room) => {
            socket.join(room);
            console.log(`User joined room: ${room}`);
        });

        // 3. Typing indicators
        socket.on("typing", (room) => socket.in(room).emit("typing"));
        socket.on("stop_typing", (room) => socket.in(room).emit("stop_typing"));

        // 4. Handling incoming messages (Text or Voice)
        socket.on("new_message", async (messageData) => {
            try {
                const { senderId, content, chatId, messageType } = messageData;

                // Save message to MongoDB
                let newMessage = await Message.create({
                    sender: senderId,
                    content: content,
                    chat: chatId,
                    messageType: messageType || "text"
                });

                // Populate sender details and chat details
                newMessage = await newMessage.populate("sender", "username email avatar");
                newMessage = await newMessage.populate("chat");
                newMessage = await User.populate(newMessage, {
                    path: "chat.users",
                    select: "username email avatar",
                });

                // Update the latest message reference in the Chat model
                await Chat.findByIdAndUpdate(chatId, { latestMessage: newMessage });

                // Broadcast to everyone in the chat room except the sender
                const chat = newMessage.chat;
                if (!chat.users) return console.log("chat.users not defined");

                chat.users.forEach((user) => {
                    if (user._id.toString() === newMessage.sender._id.toString()) return;
                    socket.in(user._id.toString()).emit("message_received", newMessage);
                });
            } catch (error) {
                console.log("Error handling new message:", error.message);
            }
        });

        // 5. Handle disconnection & offline status
        socket.on("disconnect", async () => {
            console.log(`Socket disconnected: ${socket.id}`);
            // Find user associated with this socket and set isOnline to false
            // (Optional: can be tracked cleanly via frontend ping or socket disconnect maps)
        });
    });
};

export default configureSocket;