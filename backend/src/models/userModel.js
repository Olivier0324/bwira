import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
    {
        username: {
            type: String,
            required: true,
            unique: true,
            trim: true,
        },
        email: {
            type: String,
            required: true,
            unique: true,
            lowercase: true,
        },
        password: {
            type: String,
            required: true,
        },
        avatar: {
            type: String,
            default: "", // URL to profile picture
        },
        isOnline: {
            type: Boolean,
            default: false, // Updated via Socket.io when user connects/disconnects
        },
    },
    { timestamps: true });// Automatically adds createdAt and updatedAt fields);


const User = mongoose.model("User", userSchema);

export default User;