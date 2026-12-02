import express from "express";
import http from "http";
import { Server } from "socket.io";
import cors from "cors";
import dotenv from "dotenv";

// Load environment variables
dotenv.config();

// Initialize Express app
const app = express();

// Middleware setup
app.use(cors());
app.use(express.json());

// 1. Create a raw HTTP server using Node's 'http' module
// Why? Express alone cannot handle WebSockets. Socket.io needs the raw HTTP server instance.
const server = http.createServer(app);

// 2. Attach Socket.io to the HTTP server with CORS enabled for frontend apps
const io = new Server(server, {
    cors: {
        origin: "*", // Will restrict this later when frontend is built
        methods: ["GET", "POST"]
    }
});

// Basic test route
app.get("/", (req, res) => {
    res.status(200).json({ message: "Bwira backend is running successfully!" });
});

// 3. Handle Socket.io connections
io.on("connection", (socket) => {
    console.log(`User connected: ${socket.id}`);

    // Listen for incoming chat messages from a client
    socket.on("send_message", (data) => {
        console.log("Message received:", data);

        // Broadcast the message to all connected clients
        io.emit("receive_message", data);
    });

    // Handle client disconnection
    socket.on("disconnect", () => {
        console.log(`User disconnected: ${socket.id}`);
    });
});

// Define port
const PORT = process.env.PORT || 5000;

// 4. Start the server using 'server.listen' (NOT app.listen)
server.listen(PORT, () => {
    console.log(`Bwira server running on port ${PORT}`);
});