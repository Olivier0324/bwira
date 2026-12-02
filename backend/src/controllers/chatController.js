import Chat from "../models/chatModel.js";
import User from "../models/userModel.js";

// @desc    Create or Fetch 1-on-1 Chat
// @route   POST /api/chat
export const accessChat = async (req, res) => {
    const { userId } = req.body; // The ID of the user you want to chat with

    if (!userId) {
        return res.status(400).json({ message: "UserId param not sent with request" });
    }

    // Check if a chat already exists between the logged-in user and the target user
    let isChat = await Chat.find({
        isGroupChat: false,
        $and: [
            { users: { $elemMatch: { $eq: req.user._id } } },
            { users: { $elemMatch: { $eq: userId } } },
        ],
    })
        .populate("users", "-password")
        .populate("latestMessage");

    // Populate sender details inside latestMessage if it exists
    isChat = await User.populate(isChat, {
        path: "latestMessage.sender",
        select: "username email avatar",
    });

    if (isChat.length > 0) {
        res.status(200).json(isChat[0]);
    } else {
        // If chat doesn't exist, create a new one
        const chatData = {
            chatName: "sender",
            isGroupChat: false,
            users: [req.user._id, userId],
        };

        try {
            const createdChat = await Chat.create(chatData);
            const fullChat = await Chat.findOne({ _id: createdChat._id }).populate(
                "users",
                "-password"
            );
            res.status(200).json(fullChat);
        } catch (error) {
            res.status(400).json({ message: error.message });
        }
    }
};

// @desc    Fetch all chats for a logged-in user
// @route   GET /api/chat
export const fetchChats = async (req, res) => {
    try {
        Chat.find({ users: { $elemMatch: { $eq: req.user._id } } })
            .populate("users", "-password")
            .populate("groupAdmin", "-password")
            .populate("latestMessage")
            .sort({ updatedAt: -1 })
            .then(async (results) => {
                results = await User.populate(results, {
                    path: "latestMessage.sender",
                    select: "username email avatar",
                });
                res.status(200).json(results);
            });
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
};

// @desc    Create New Group Chat
// @route   POST /api/chat/group
export const createGroupChat = async (req, res) => {
    const { users, name } = req.body; // users = JSON array of user IDs, name = group name

    if (!users || !name) {
        return res.status(400).json({ message: "Please fill all the fields" });
    }

    let parsedUsers = JSON.parse(users);

    if (parsedUsers.length < 2) {
        return res.status(400).json({ message: "More than 2 users are required to form a group chat" });
    }

    // Add the currently logged-in user to the group participants list
    parsedUsers.push(req.user._id);

    try {
        const groupChat = await Chat.create({
            chatName: name,
            users: parsedUsers,
            isGroupChat: true,
            groupAdmin: req.user._id,
        });

        const fullGroupChat = await Chat.findOne({ _id: groupChat._id })
            .populate("users", "-password")
            .populate("groupAdmin", "-password");

        res.status(200).json(fullGroupChat);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
};

// @desc    Rename Group
// @route   PUT /api/chat/rename
export const renameGroup = async (req, res) => {
    const { chatId, chatName } = req.body;

    try {
        const updatedChat = await Chat.findByIdAndUpdate(
            chatId,
            { chatName },
            { new: true } // Return the updated document
        )
            .populate("users", "-password")
            .populate("groupAdmin", "-password");

        if (!updatedChat) {
            return res.status(404).json({ message: "Chat not found" });
        }

        res.status(200).json(updatedChat);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
};

// @desc    Add user to group
// @route   PUT /api/chat/groupadd
export const addToGroup = async (req, res) => {
    const { chatId, userId } = req.body;

    try {
        // Check if the user is already in the group or if requester is admin (optional enhancement)
        const added = await Chat.findByIdAndUpdate(
            chatId,
            { $push: { users: userId } },
            { new: true }
        )
            .populate("users", "-password")
            .populate("groupAdmin", "-password");

        if (!added) {
            return res.status(404).json({ message: "Chat not found" });
        }

        res.status(200).json(added);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
};

// @desc    Remove user from group
// @route   PUT /api/chat/groupremove
export const removeFromGroup = async (req, res) => {
    const { chatId, userId } = req.body;

    try {
        const removed = await Chat.findByIdAndUpdate(
            chatId,
            { $pull: { users: userId } }, // $pull removes the userId from the users array
            { new: true }
        )
            .populate("users", "-password")
            .populate("groupAdmin", "-password");

        if (!removed) {
            return res.status(404).json({ message: "Chat not found" });
        }

        res.status(200).json(removed);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
};