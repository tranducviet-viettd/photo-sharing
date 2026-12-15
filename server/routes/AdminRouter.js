const express = require("express");
const User = require("../db/userModel");

const router = express.Router();

// 1. POST /admin/login - Kiểm tra cả login_name VÀ password
router.post("/login", async (request, response) => {
  try {
    const { login_name, password } = request.body || {};

    if (!login_name || typeof login_name !== "string") {
      return response.status(400).send("Missing login_name");
    }

    const user = await User.findOne({ login_name: login_name.trim() }).lean();

    if (!user) {
      return response.status(400).send("Login name does not exist");
    }

    // Kiểm tra mật khẩu (Problem 4)
    if (!password || user.password !== password) {
      return response.status(400).send("Incorrect password");
    }

    // Không được trả password về cho client theo đúng dặn dò của đề bài!
    const loggedInUser = {
      _id: user._id,
      first_name: user.first_name,
      last_name: user.last_name,
      login_name: user.login_name,
    };

    request.session.user = loggedInUser;

    return response.status(200).json(loggedInUser);
  } catch (error) {
    console.error("Login error:", error);
    return response.status(500).send("Server error");
  }
});
// 2. POST /admin/logout - Xóa session
router.post("/logout", (request, response) => {
  // Nếu chưa đăng nhập mà đòi logout -> Trả về 400 theo đúng đề
  if (!request.session || !request.session.user) {
    return response.status(400).send("User is not logged in");
  }

  request.session.destroy((err) => {
    if (err) {
      return response.status(500).send("Logout failed");
    }
    return response.status(200).json({ message: "Logged out" });
  });
});

// 3. GET /admin/current - Giúp Frontend hỏi xem F5 trang còn đang đăng nhập không
router.get("/current", (request, response) => {
  if (!request.session || !request.session.user) {
    return response.status(401).send("Not logged in");
  }
  return response.status(200).json(request.session.user);
});

module.exports = router;