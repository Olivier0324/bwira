import multer from "multer";
import path from "path";

// Configure storage engine for uploaded files and audio
const storage = multer.diskStorage({
    destination(req, file, cb) {
        cb(null, "uploads/");
    },
    filename(req, file, cb) {
        cb(
            null,
            `${file.fieldname}-${Date.now()}${path.extname(file.originalname)}`
        );
    },
});

// File filter supporting audio, images, and general documents
const checkFileType = (file, cb) => {
    const filetypes = /jpeg|jpg|png|webp|pdf|doc|docx|mp3|wav|webm/;
    const extname = filetypes.test(path.extname(file.originalname).toLowerCase());
    const mimetype = filetypes.test(file.mimetype);

    if (extname || mimetype) {
        return cb(null, true);
    } else {
        cb(new Error("Error: Unsupported file type!"));
    }
};

export const upload = multer({
    storage,
    fileFilter: function (req, file, cb) {
        checkFileType(file, cb);
    },
});

// Generic file upload controller
export const uploadFile = (req, res) => {
    if (!req.file) {
        return res.status(400).json({ message: "No file uploaded" });
    }

    const fileUrl = `${req.protocol}://${req.get("host")}/uploads/${req.file.filename}`;

    res.status(200).json({
        message: "File uploaded successfully",
        url: fileUrl,
        fileType: req.file.mimetype.includes("audio")
            ? "voice"
            : req.file.mimetype.includes("image")
                ? "image"
                : "file",
    });
};

// Alias so older route imports expecting uploadVoiceNote won't crash
export const uploadVoiceNote = uploadFile;