const express = require('express');
const cors = require('cors');
const path = require('path');
const session = require('express-session'); 

const dbConnect = require('./db/dbConnect');
const AdminRouter = require('./routes/AdminRouter');
const UserRouter = require('./routes/UserRouter');
const PhotoRouter = require('./routes/PhotoRouter');
const CommentRouter = require('./routes/CommentRouter');
const UploadRouter = require('./routes/UploadRouter');

const app = express();

// Middleware cho phép gửi kèm Cookie phiên đăng nhập
app.use(cors({ origin: true, credentials: true }));
app.use(express.json());

app.use(
  session({
    secret: 'photo-app-secret-key',
    resave: false,
    saveUninitialized: false,
  })
);
// 4. Mở cổng công khai cho /admin/login và /admin/logout (KHÔNG bị chặn 401)
app.use('/admin', AdminRouter);
app.use('/user', UserRouter);
// 5. TRẠM GÁC 401: Mọi API đặt bên dưới dòng này nếu chưa đăng nhập đều bị chặn với mã 401!
app.use((req, res, next) => {
  if (!req.session || !req.session.user) {
    return res.status(401).send('Unauthorized');
  }
  next();
});

// Cho phep truy cap anh
app.use('/images', express.static(path.join(__dirname, 'images')));

// API lay thong tin nguoi dung


// API lay anh va binh luan
app.use('/photosOfUser', PhotoRouter);

app.use('/commentsOfPhoto', CommentRouter);

app.use('/photos', UploadRouter);

// API kiem tra server
app.get('/', (req, res) => {
  res.json({
    message: 'Photo Sharing Backend is running!',
  });
});

const PORT = process.env.PORT || 8081;

// Khoi dong backend
async function startServer() {
  try {
    console.log('Connecting to MongoDB Atlas...');

    await dbConnect();

    console.log('MongoDB connected successfully!');

    app.listen(PORT, '0.0.0.0', () => {
      console.log(`Server listening on port ${PORT}`);
    });
  } catch (error) {
    console.error('Database connection failed:', error.message);

    process.exitCode = 1;
  }
}

startServer();
