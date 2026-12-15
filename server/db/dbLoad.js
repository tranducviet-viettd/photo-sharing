
const mongoose = require("mongoose");
require("dotenv").config();

const models = require("../modelData/models.js");

const User = require("./userModel.js");
const Photo = require("./photoModel.js");
const SchemaInfo = require("./schemaInfo.js");

const versionString = "1.0";

async function dbLoad() {
  // 1. Kết nối MongoDB Atlas
  if (!process.env.DB_URL) {
    throw new Error("Khong tim thay DB_URL trong file .env");
  }

  await mongoose.connect(process.env.DB_URL);
  console.log("Successfully connected to MongoDB Atlas!");

  // 2. Xóa dữ liệu mẫu cũ
  await User.deleteMany({});
  await Photo.deleteMany({});
  await SchemaInfo.deleteMany({});

  console.log("Old database records deleted!");

  // 3. Lấy danh sách người dùng từ dữ liệu giả
  const userModels = models.userListModel();

  // Ánh xạ ID giả sang ID MongoDB thật
  const mapFakeId2RealId = {};

  // 4. Thêm người dùng vào MongoDB
  for (const user of userModels) {
    const userObj = new User({
      first_name: user.first_name,
      last_name: user.last_name,
      location: user.location,
      description: user.description,
      occupation: user.occupation,
      login_name: user.last_name.toLowerCase(),
       password: "weak",
    });

    await userObj.save();

    mapFakeId2RealId[user._id] = userObj._id;

    console.log(
      "Adding user:",
      user.first_name + " " + user.last_name,
      "with ID:",
      userObj._id
    );
  }

  // 5. Lấy danh sách ảnh của tất cả người dùng
  const photoModels = [];
  const userIDs = Object.keys(mapFakeId2RealId);

  userIDs.forEach((id) => {
    photoModels.push(...models.photoOfUserModel(id));
  });

  let commentCount = 0;

  // 6. Thêm ảnh và bình luận vào MongoDB
  for (const photo of photoModels) {
    const photoObj = await Photo.create({
      file_name: photo.file_name,
      date_time: photo.date_time,
      user_id: mapFakeId2RealId[photo.user_id],
    });

    if (photo.comments) {
      for (const comment of photo.comments) {
        photoObj.comments.push({
          comment: comment.comment,
          date_time: comment.date_time,
          user_id: mapFakeId2RealId[comment.user._id],
        });

        commentCount++;

        console.log(
          "Adding comment by user:",
          comment.user.first_name,
          comment.user.last_name,
          "to photo:",
          photo.file_name
        );
      }
    }

    await photoObj.save();

    console.log(
      "Adding photo:",
      photo.file_name,
      "of user ID:",
      photoObj.user_id
    );
  }

  // 7. Tạo thông tin phiên bản schema
  const schemaInfo = await SchemaInfo.create({
    version: versionString,
  });

  console.log(
    "SchemaInfo object created with version:",
    schemaInfo.version
  );

  // 8. Thống kê kết quả
  console.log("--------------------------------");
  console.log("Database loaded successfully!");
  console.log("Total users:", userModels.length);
  console.log("Total photos:", photoModels.length);
  console.log("Total comments:", commentCount);
  console.log("--------------------------------");
}

// 9. Chạy chương trình và đóng kết nối
dbLoad()
  .catch((error) => {
    console.error("Error loading database:", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await mongoose.disconnect();
    console.log("MongoDB connection closed.");
  });
