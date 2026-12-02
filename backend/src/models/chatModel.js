import mongoose from "mongoose";

const chatSchema = new mongoose.Schema(
    {
        chatName: {
            type: String,
            trim: true,
            default: "Sender", // Used if it's a group chat name
        },
        isGroupChat: {
            type: Boolean,
            default: false,
        },
        users: [
            {
                type: mongoose.Schema.Types.ObjectId,
                ref: "User", // References the User model
            },
        ],
        latestMessage: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Message", // References the last message sent for chat list previews
        },
        groupAdmin: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User", // Only populated if isGroupChat is true
        },
    },
    { timestamps: true }
);

const Chat = mongoose.model("Chat", chatSchema);

export default Chat;