import React, { useState, useEffect } from 'react';
import {
  Typography,
  Paper,
  Button,
  Box,
  CircularProgress,
  Alert,
} from '@mui/material';

import { useParams, Link } from 'react-router-dom';
import fetchModel from '../../lib/fetchModelData';

import './styles.css';

function UserDetail() {
  // Lay ID nguoi dung tu URL
  const { userId } = useParams();

  // Luu thong tin nguoi dung lay tu backend
  const [user, setUser] = useState(null);

  // Trang thai tai du lieu va loi
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let active = true;

    async function loadUser() {
      try {
        setLoading(true);
        setError(null);
        setUser(null);

        // Goi API GET /user/:id
        const data = await fetchModel(`/user/${userId}`);

        if (active) {
          setUser(data);
        }
      } catch (err) {
        console.error('Error loading user detail:', err);

        if (active) {
          setError('Cannot load user information');
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    if (userId) {
      loadUser();
    } else {
      setUser(null);
      setError('User ID is missing');
      setLoading(false);
    }

    return () => {
      active = false;
    };
  }, [userId]);

  // Hien thi trong khi tai du lieu
  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', p: 4 }}>
        <CircularProgress />
      </Box>
    );
  }

  // Hien thi khi co loi
  if (error) {
    return <Alert severity="error">{error}</Alert>;
  }

  // Khong tim thay nguoi dung
  if (!user) {
    return <Typography>User not found.</Typography>;
  }

  return (
    <Paper elevation={0} sx={{ p: 3 }}>
      <Typography variant="h4" gutterBottom>
        {user.first_name} {user.last_name}
      </Typography>

      <Box sx={{ mt: 3 }}>
        <Typography variant="subtitle1" fontWeight="bold">
          Location
        </Typography>
        <Typography paragraph>{user.location}</Typography>

        <Typography variant="subtitle1" fontWeight="bold">
          Occupation
        </Typography>
        <Typography paragraph>{user.occupation}</Typography>

        <Typography variant="subtitle1" fontWeight="bold">
          Description
        </Typography>
        <Typography paragraph>{user.description}</Typography>
      </Box>

      <Button
        component={Link}
        to={`/photos/${user._id}`}
        variant="contained"
        sx={{ mt: 2 }}
      >
        View Photos
      </Button>
    </Paper>
  );
}

export default UserDetail;
