const express = require('express');
const cors = require('cors');
const path = require('path');

// Lay du lieu mau tu file cua thay
const models = require('./modelData/models');

const app = express();

app.use(cors());
app.use(express.json());

// Cung cap anh
app.use('/images', express.static(path.join(__dirname, 'images')));

// ====================================
// API 1: GET /user/list
// ====================================
app.get('/user/list', (req, res) => {
  const users = models.userListModel();

  const result = users.map((user) => ({
    _id: user._id,
    first_name: user.first_name,
    last_name: user.last_name,
  }));

  return res.status(200).json(result);
});

// ====================================
// API 2: GET /user/:id
// ====================================
app.get('/user/:id', (req, res) => {
  const userId = req.params.id;

  const user = models.userModel(userId);

  if (!user) {
    return res.status(400).json({
      message: 'User not found',
    });
  }

  return res.status(200).json({
    _id: user._id,
    first_name: user.first_name,
    last_name: user.last_name,
    location: user.location,
    description: user.description,
    occupation: user.occupation,
  });
});

// ====================================
// API 3: GET /photosOfUser/:id
// ====================================
app.get('/photosOfUser/:id', (req, res) => {
  const userId = req.params.id;

  const user = models.userModel(userId);

  if (!user) {
    return res.status(400).json({
      message: 'User not found',
    });
  }

  const photos = models.photoOfUserModel(userId);

  const result = photos.map((photo) => ({
    _id: photo._id,
    user_id: photo.user_id,
    file_name: photo.file_name,
    date_time: photo.date_time,

    comments: (photo.comments || []).map((comment) => ({
      _id: comment._id,
      comment: comment.comment,
      date_time: comment.date_time,

      user: {
        _id: comment.user._id,
        first_name: comment.user.first_name,
        last_name: comment.user.last_name,
      },
    })),
  }));

  return res.status(200).json(result);
});

// ====================================
// API kiem tra server
// ====================================
app.get('/', (req, res) => {
  res.json({
    message: 'Photo Sharing Backend is running!',
    database: 'Local Model Data',
  });
});

// Khoi dong server
const PORT = process.env.PORT || 8081;

app.listen(PORT, '0.0.0.0', () => {
  console.log('==============================');
  console.log('Photo Sharing Backend Started');
  console.log(`Server listening on port ${PORT}`);
  console.log('Using Local Model Data');
  console.log('==============================');
});
