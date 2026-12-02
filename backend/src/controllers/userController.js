import User from "../models/userModel.js";

// @desc    Get all users or search users by query
// @route   GET /api/user?search=keyword
export const allUsers = async (req, res) => {
    // Check if search query exists in URL parameters (e.g., /api/user?search=cedric)
    const keyword = req.query.search
        ? {
            $or: [
                { username: { $regex: req.query.search, $options: "i" } }, // Case-insensitive regex match for username
                { email: { $regex: req.query.search, $options: "i" } },    // Case-insensitive regex match for email
            ],
        }
        : {};

    try {
        // Find users matching keyword, but exclude the currently logged-in user (req.user._id)
        const users = await User.find(keyword)
            .find({ _id: { $ne: req.user._id } })
            .select("-password"); // Never return passwords

        res.status(200).json(users);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};