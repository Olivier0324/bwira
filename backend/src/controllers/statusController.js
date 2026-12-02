import Status from "../models/statusModel.js";

// @desc    Create a new status
// @route   POST /api/status
export const createStatus = async (req, res) => {
    try {
        const { mediaUrl, caption } = req.body;

        if (!mediaUrl) {
            return res.status(400).json({ message: "Media URL is required for a status" });
        }

        const status = await Status.create({
            user: req.user._id,
            mediaUrl,
            caption: caption || "",
        });

        const populatedStatus = await Status.findById(status._id).populate(
            "user",
            "username email avatar"
        );

        res.status(201).json(populatedStatus);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Get active statuses from users
// @route   GET /api/status
export const getStatuses = async (req, res) => {
    try {
        const statuses = await Status.find({})
            .populate("user", "username email avatar")
            .sort({ createdAt: -1 });

        res.status(200).json(statuses);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};
