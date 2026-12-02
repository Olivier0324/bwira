import Post from "../models/postModel.js";

// @desc    Create a new post
// @route   POST /api/posts
export const createPost = async (req, res) => {
    try {
        const { content, mediaUrl } = req.body;

        if (!content) {
            return res.status(400).json({ message: "Post content cannot be empty" });
        }

        const post = await Post.create({
            author: req.user._id,
            content,
            mediaUrl: mediaUrl || "",
        });

        const populatedPost = await Post.findById(post._id).populate(
            "author",
            "username email avatar"
        );

        res.status(201).json(populatedPost);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Get all posts for the feed
// @route   GET /api/posts
export const getPosts = async (req, res) => {
    try {
        const posts = await Post.find({})
            .populate("author", "username email avatar")
            .populate("comments.user", "username email avatar")
            .sort({ createdAt: -1 }); // Newest posts first

        res.status(200).json(posts);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Like or Unlike a post
// @route   PUT /api/posts/:id/like
export const toggleLikePost = async (req, res) => {
    try {
        const post = await Post.findById(req.params.id);

        if (!post) {
            return res.status(404).json({ message: "Post not found" });
        }

        // Check if user already liked the post
        if (post.likes.includes(req.user._id)) {
            // Unlike
            post.likes.pull(req.user._id);
        } else {
            // Like
            post.likes.push(req.user._id);
        }

        await post.save();
        res.status(200).json(post.likes);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Add comment to post
// @route   POST /api/posts/:id/comment
export const addComment = async (req, res) => {
    try {
        const { text } = req.body;

        if (!text) {
            return res.status(400).json({ message: "Comment text is required" });
        }

        const post = await Post.findById(req.params.id);
        if (!post) {
            return res.status(404).json({ message: "Post not found" });
        }

        post.comments.push({
            user: req.user._id,
            text,
        });

        await post.save();

        const updatedPost = await Post.findById(req.params.id)
            .populate("author", "username email avatar")
            .populate("comments.user", "username email avatar");

        res.status(200).json(updatedPost.comments);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};