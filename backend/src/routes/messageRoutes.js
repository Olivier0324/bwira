import express from "express";
import { protect } from "../middleware/authMiddleware.js";
import { allMessages } from "../controllers/messageController.js";

const router = express.Router();
router.get("/:chatId", protect, allMessages);

export default router;