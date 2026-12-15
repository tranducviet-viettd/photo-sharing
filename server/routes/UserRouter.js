const express = require("express");
const mongoose = require("mongoose");
const User = require("../db/userModel");

const router = express.Router();

// POST /user - Đăng ký tài khoản mới (Problem 4 - Cho phép người chưa login gọi được)
router.post("/", async (request, response) => {
  try {
    const {
      login_name,
      password,
      first_name,
      last_name,
      location = "",
      description = "",
      occupation = "",
    } = request.body || {};

    // Kiểm tra 4 trường bắt buộc không được rỗng
    if (!login_name || typeof login_name !== "string" || !login_name.trim()) {
      return response.status(400).send("Login name is required.");
    }
    if (!password || typeof password !== "string" || !password.trim()) {
      return response.status(400).send("Password is required.");
    }
    if (!first_name || typeof first_name !== "string" || !first_name.trim()) {
      return response.status(400).send("First name is required.");
    }
    if (!last_name || typeof last_name !== "string" || !last_name.trim()) {
      return response.status(400).send("Last name is required.");
    }

    const cleanLogin = login_name.trim();

    // Kiểm tra xem login_name đã tồn tại chưa
    const existing = await User.findOne({ login_name: cleanLogin }).lean();
    if (existing) {
      return response
        .status(400)
        .send(`Login name "${cleanLogin}" already exists!`);
    }

    // Tạo user mới trong MongoDB
    const newUser = await User.create({
      login_name: cleanLogin,
      password: password,
      first_name: first_name.trim(),
      last_name: last_name.trim(),
      location: location,
      description: description,
      occupation: occupation,
    });

    // Đề yêu cầu trả về bắt buộc có thuộc tính login_name (và không lộ password)
    return response.status(200).json({
      _id: newUser._id,
      login_name: newUser.login_name,
      first_name: newUser.first_name,
      last_name: newUser.last_name,
    });
  } catch (error) {
    console.error("Error registering user:", error);
    return response.status(400).send("Registration failed.");
  }
});

// Chặn 401 đối với các lệnh GET (/user/list và /user/:id) nếu chưa đăng nhập
router.use((request, response, next) => {
  if (!request.session || !request.session.user) {
    return response.status(401).send("Unauthorized");
  }
  next();
});

// API 1: GET /user/list
router.get("/list", async (request, response) => {
  try {
    const users = await User.find({})
      .select("_id first_name last_name")
      .lean();

    response.status(200).json(users);
  } catch (error) {
    console.error("Error getting user list:", error);
    response.status(500).json({ message: "Cannot get user list" });
  }
});

// API 2: GET /user/:id
router.get("/:id", async (request, response) => {
  try {
    const userId = request.params.id;

    if (!mongoose.isObjectIdOrHexString(userId)) {
      return response.status(400).json({ message: "Invalid user ID" });
    }

    const user = await User.findById(userId)
      .select("_id first_name last_name location description occupation")
      .lean();

    if (!user) {
      return response.status(400).json({ message: "User not found" });
    }

    return response.status(200).json(user);
  } catch (error) {
    console.error("Error getting user detail:", error);
    return response.status(500).json({ message: "Cannot get user detail" });
  }
});

module.exports = router;