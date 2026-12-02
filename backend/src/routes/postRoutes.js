import express from "express";
import { protect } from "../middleware/authMiddleware.js";
import {
    createPost,
    getPosts,
    toggleLikePost,
    addComment,
} from "../controllers/postController.js";

const router = express.Router();

router.route("/").post(protect, createPost).get(protect, getPosts);
router.route("/:id/like").put(protect, toggleLikePost);
router.route("/:id/comment").post(protect, addComment);

export default router;