const express = require("express");
const multer = require("multer");
const path = require("path");
const fs = require("fs");
const Photo = require("../db/photoModel");

const router = express.Router();

// Đảm bảo thư mục server/images tồn tại
const imagesDir = path.join(__dirname, "..", "images");
if (!fs.existsSync(imagesDir)) {
  fs.mkdirSync(imagesDir, { recursive: true });
}

// Cấu hình Multer tự sinh tên file duy nhất (unique name) lưu vào server/images
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, imagesDir);
  },
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname) || ".jpg";
    const uniqueName = `U${Date.now()}_${Math.round(Math.random() * 1e9)}${ext}`;
    cb(null, uniqueName);
  },
});

const upload = multer({ storage });

// POST /photos/new
router.post("/new", upload.any(), async (request, response) => {
  try {
    const file =
      request.files && request.files.length > 0 ? request.files[0] : null;

    // Đề bài bắt buộc: Không có file gửi lên -> Trả về status 400
    if (!file) {
      return response.status(400).send("No file uploaded");
    }

    // Lưu Photo mới vào MongoDB gắn với user đang đăng nhập
    const newPhoto = await Photo.create({
      file_name: file.filename,
      date_time: new Date(),
      user_id: request.session.user._id,
      comments: [],
    });

    return response.status(200).json(newPhoto);
  } catch (error) {
    console.error("Error uploading photo:", error);
    return response.status(500).send("Upload failed");
  }
});

module.exports = router;