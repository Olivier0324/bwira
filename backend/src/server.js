import express from "express";
import http from "http";
import path from "path";
import { Server } from "socket.io";
import swaggerUi from "swagger-ui-express";
import YAML from "yamljs";
import cors from "cors";
import dotenv from "dotenv";
import connectDB from "./config/db.js";
import authRoutes from "./routes/authRoutes.js";
import chatRoutes from "./routes/chatRoutes.js";     // Import chat routes
import messageRoutes from "./routes/messageRoutes.js";
import userRoutes from "./routes/userRoutes.js";
import uploadRoutes from "./routes/uploadRoutes.js"; // Import upload routes
import postRoutes from "./routes/postRoutes.js";
import statusRoutes from "./routes/statusRoutes.js";
import configureSocket from "./sockets/chatSocket.js"; // Import socket logic

dotenv.config();
connectDB();

const app = express();
const swaggerDocument = YAML.load("./swagger.yaml");
app.use("/api-docs", swaggerUi.serve, swaggerUi.setup(swaggerDocument));
app.use(cors());
app.use(express.json());

// API Routes
app.use("/api/v1/auth", authRoutes);
app.use("/api/v1/chat", chatRoutes);
app.use("/api/v1/message", messageRoutes);
app.use("/api/v1/user", userRoutes);
app.use("/api/v1/upload", uploadRoutes);
app.use("/api/v1/posts", postRoutes);
app.use("/api/v1/status", statusRoutes);
// Make the uploads folder statically accessible so audio files can be fetched by URL
const __dirname = path.resolve();
app.use("/uploads", express.static(path.join(__dirname, "/uploads")));
const server = http.createServer(app);

const io = new Server(server, {
    cors: {
        origin: "*",
        methods: ["GET", "POST"]
    }
});

// Initialize Socket.io event handlers
configureSocket(io);

app.get("/", (req, res) => {
    res.status(200).json({ message: "Bwira backend is running successfully!" });
});

const PORT = process.env.PORT || 5000;

server.listen(PORT, () => {
    console.log(`Bwira server running on port ${PORT}`);
});