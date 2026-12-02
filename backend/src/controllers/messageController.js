import Message from "../models/messageModel.js";
import Chat from "../models/chatModel.js";

// @desc    Get all messages for a specific chat
// @route   GET /api/message/:chatId
export const allMessages = async (req, res) => {
    try {
        const messages = await Message.find({ chat: req.params.chatId })
            .populate("sender", "username email avatar")
            .populate("chat");
        res.json(messages);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
};