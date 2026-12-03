import express from "express";
import { protect } from "../middleware/authMiddleware.js";
import { upload, uploadFile } from "../controllers/uploadController.js";

const router = express.Router();

// Must match formData.append("file", ...) on the frontend
router.post("/", protect, upload.single("file"), uploadFile);

export default router;