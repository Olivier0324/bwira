import express from "express";
import { protect } from "../middleware/authMiddleware.js";
import {
    createStatus,
    getStatuses,
} from "../controllers/statusController.js";

const router = express.Router();

router.route("/").post(protect, createStatus).get(protect, getStatuses);

export default router;