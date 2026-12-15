
const express = require("express");
const mongoose = require("mongoose");

const Photo = require("../db/photoModel");
const User = require("../db/userModel");

const router = express.Router();

// API 3: GET /photosOfUser/:id
// Lay tat ca anh cua mot nguoi dung
router.get("/:id", async (request, response) => {
  try {
    const userId = request.params.id;

    // 1. Kiem tra ID co hop le khong
    if (!mongoose.isObjectIdOrHexString(userId)) {
      return response.status(400).json({
        message: "Invalid user ID",
      });
    }

    // 2. Kiem tra nguoi dung co ton tai khong
    const user = await User.findById(userId)
      .select("_id")
      .lean();

    if (!user) {
      return response.status(400).json({
        message: "User not found",
      });
    }

    // 3. Lay danh sach anh cua nguoi dung
    const photos = await Photo.find({
      user_id: userId,
    })
      .select("_id user_id file_name date_time comments")
      .lean();

    // 4. Lay danh sach ID cua nguoi binh luan
    const commenterIds = [];

    for (const photo of photos) {
      for (const comment of photo.comments || []) {
        if (comment.user_id) {
          commenterIds.push(comment.user_id);
        }
      }
    }

    // 5. Lay thong tin nguoi binh luan tu database
    const users = await User.find({
      _id: { $in: commenterIds },
    })
      .select("_id first_name last_name")
      .lean();

    // 6. Tao bang anh xa ID -> thong tin user
    const userMap = {};

    for (const user of users) {
      userMap[user._id.toString()] = {
        _id: user._id,
        first_name: user.first_name,
        last_name: user.last_name,
      };
    }

    // 7. Ghép du lieu anh va binh luan
    const result = photos.map((photo) => {
      const comments = (photo.comments || []).map(
        (comment) => {
          return {
            _id: comment._id,
            comment: comment.comment,
            date_time: comment.date_time,
            user:
              userMap[comment.user_id.toString()] || null,
          };
        }
      );

      return {
        _id: photo._id,
        user_id: photo.user_id,
        file_name: photo.file_name,
        date_time: photo.date_time,
        comments: comments,
      };
    });

    // 8. Tra ve ket qua JSON
    return response.status(200).json(result);

  } catch (error) {
    console.error("Error getting photos:", error);

    return response.status(500).json({
      message: "Cannot get photos of user",
    });
  }
});

module.exports = router;
