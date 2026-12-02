import express from "express";
import { protect } from "../middleware/authMiddleware.js";
import { upload, uploadVoiceNote } from "../controllers/uploadController.js";

const router = express.Router();

// 'audio' matches the form-field name expected from the frontend
router.route("/").post(protect, upload.single("audio"), uploadVoiceNote);

export default router;