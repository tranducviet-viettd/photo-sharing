import React, { useState, useEffect } from 'react';
import {
  Typography,
  Paper,
  Box,
  Divider,
  Link as MuiLink,
  CircularProgress,
  Alert,
  TextField,
  Button,
} from '@mui/material';

import { useParams, Link } from 'react-router-dom';
import fetchModel from '../../lib/fetchModelData';

import './styles.css';

function formatDate(dateString) {
  const date = new Date(dateString);

  if (isNaN(date.getTime())) {
    return dateString;
  }

  return date.toLocaleString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });
}

function UserPhotos({ photoRefresh }) {
  const { userId } = useParams();

  const [user, setUser] = useState(null);
  const [photos, setPhotos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Lưu nội dung đang gõ và lỗi của từng bức ảnh riêng biệt (key là photo._id)
  const [newComments, setNewComments] = useState({});
  const [commentErrors, setCommentErrors] = useState({});

  useEffect(() => {
    let active = true;

    async function loadData() {
      try {
        setLoading(true);
        setError(null);
        setUser(null);
        setPhotos([]);

        const [userData, photosData] = await Promise.all([
          fetchModel(`/user/${userId}`),
          fetchModel(`/photosOfUser/${userId}`),
        ]);

        if (active) {
          setUser(userData);
          setPhotos(photosData);
        }
      } catch (err) {
        console.error('Error loading photos:', err);
        if (active) {
          setError('Cannot load photos from backend');
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    if (userId) {
      loadData();
    } else {
      setError('User ID is missing');
      setLoading(false);
    }

    return () => {
      active = false;
    };
  }, [userId, photoRefresh]);

  // Hàm gửi bình luận mới lên POST /commentsOfPhoto/:photo_id
  const handleAddComment = async (e, photoId) => {
    e.preventDefault();
    const commentText = (newComments[photoId] || '').trim();

    if (!commentText) {
      setCommentErrors((prev) => ({
        ...prev,
        [photoId]: 'Comment cannot be empty!',
      }));
      return;
    }

    try {
      setCommentErrors((prev) => ({ ...prev, [photoId]: '' }));

      const response = await fetch(`/commentsOfPhoto/${photoId}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ comment: commentText }),
      });

      if (!response.ok) {
        const errMsg = await response.text();
        setCommentErrors((prev) => ({
          ...prev,
          [photoId]: errMsg || 'Failed to post comment',
        }));
        return;
      }

      // 1. Xóa trắng ô vừa gõ
      setNewComments((prev) => ({ ...prev, [photoId]: '' }));

      // 2. Tải lại danh sách ảnh để bình luận mới xuất hiện ngay lập tức trên màn hình!
      const updatedPhotos = await fetchModel(`/photosOfUser/${userId}`);
      setPhotos(updatedPhotos);
    } catch (err) {
      setCommentErrors((prev) => ({
        ...prev,
        [photoId]: 'Network error while posting comment',
      }));
    }
  };

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', p: 4 }}>
        <CircularProgress />
      </Box>
    );
  }

  if (error) {
    return (
      <Alert severity="error" sx={{ m: 2 }}>
        {error}
      </Alert>
    );
  }

  if (!user) {
    return <Typography>User not found.</Typography>;
  }

  return (
    <Box sx={{ p: 2 }}>
      <Typography variant="h4" gutterBottom>
        Photos of {user.first_name} {user.last_name}
      </Typography>

      {photos.length === 0 && <Typography>This user has no photos.</Typography>}

      {photos.map((photo) => (
        <Paper key={photo._id} elevation={2} sx={{ p: 2, mb: 3 }}>
          <Box sx={{ textAlign: 'center' }}>
            <img
              src={`/images/${photo.file_name}`}
              alt={photo.file_name}
              style={{
                maxWidth: '100%',
                maxHeight: '500px',
                objectFit: 'contain',
              }}
            />
          </Box>

          <Typography
            variant="body2"
            color="text.secondary"
            sx={{ mt: 2, mb: 2 }}
          >
            Posted on: {formatDate(photo.date_time)}
          </Typography>

          <Divider sx={{ mb: 2 }} />

          <Typography variant="h6" gutterBottom>
            Comments ({photo.comments?.length || 0})
          </Typography>

          {photo.comments && photo.comments.length > 0 ? (
            photo.comments.map((comment) => (
              <Box key={comment._id} sx={{ mb: 2 }}>
                <Typography variant="body2" color="text.secondary">
                  {formatDate(comment.date_time)}
                </Typography>

                <Typography variant="subtitle2">
                  {comment.user ? (
                    <MuiLink
                      component={Link}
                      to={`/users/${comment.user._id}`}
                      underline="hover"
                    >
                      {comment.user.first_name} {comment.user.last_name}
                    </MuiLink>
                  ) : (
                    'Unknown user'
                  )}
                </Typography>

                <Typography variant="body1" sx={{ whiteSpace: 'pre-wrap' }}>
                  {comment.comment}
                </Typography>
              </Box>
            ))
          ) : (
            <Typography color="text.secondary" sx={{ mb: 2 }}>
              No comments yet.
            </Typography>
          )}

          {/* Ô nhập thêm bình luận mới (Problem 2) */}
          <Box
            component="form"
            onSubmit={(e) => handleAddComment(e, photo._id)}
            sx={{ mt: 2 }}
          >
            {commentErrors[photo._id] && (
              <Alert severity="error" sx={{ mb: 1 }}>
                {commentErrors[photo._id]}
              </Alert>
            )}
            <Box sx={{ display: 'flex', gap: 1 }}>
              <TextField
                size="small"
                fullWidth
                placeholder="Write a comment..."
                value={newComments[photo._id] || ''}
                onChange={(e) =>
                  setNewComments((prev) => ({
                    ...prev,
                    [photo._id]: e.target.value,
                  }))
                }
              />
              <Button type="submit" variant="contained">
                Post
              </Button>
            </Box>
          </Box>
        </Paper>
      ))}
    </Box>
  );
}

export default UserPhotos;