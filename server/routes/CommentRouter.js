const express = require("express");
const mongoose = require("mongoose");
const Photo = require("../db/photoModel");

const router = express.Router();

// POST /commentsOfPhoto/:photo_id
router.post("/:photo_id", async (request, response) => {
  try {
    const photoId = request.params.photo_id;
    const { comment } = request.body || {};

    // 1. Đề bài bắt buộc: Từ chối comment rỗng với mã 400 (Bad Request)
    if (!comment || typeof comment !== "string" || !comment.trim()) {
      return response.status(400).send("Comment cannot be empty");
    }

    // 2. Kiểm tra ID ảnh hợp lệ
    if (!mongoose.isObjectIdOrHexString(photoId)) {
      return response.status(400).send("Invalid photo ID");
    }

    const photo = await Photo.findById(photoId);
    if (!photo) {
      return response.status(400).send("Photo not found");
    }

    // 3. Nhét bình luận mới kèm ID người đang đăng nhập & giờ hiện tại
    photo.comments.push({
      comment: comment.trim(),
      date_time: new Date(),
      user_id: request.session.user._id,
    });

    await photo.save();

    return response.status(200).json({ message: "Comment added" });
  } catch (error) {
    console.error("Error adding comment:", error);
    return response.status(500).send("Server error");
  }
});

module.exports = router;