import mongoose from "mongoose";

const statusSchema = new mongoose.Schema(
    {
        user: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true,
        },
        mediaUrl: {
            type: String,
            required: true,
        },
        caption: {
            type: String,
            default: "",
        },
        createdAt: {
            type: Date,
            default: Date.now,
            expires: 86400, // MongoDB TTL index: automatically deletes document after 24 hours (86400 seconds)
        },
    },
    { timestamps: true }
);

const Status = mongoose.model("Status", statusSchema);

export default Status;