import React, { useState, useEffect } from 'react';
import {
  Divider,
  List,
  ListItemButton,
  ListItemText,
  Typography,
  CircularProgress,
  Alert,
} from '@mui/material';

import { Link, useLocation } from 'react-router-dom';
import fetchModel from '../../lib/fetchModelData';

import './styles.css';

function UserList({ currentUser }) {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const location = useLocation();

  useEffect(() => {
    // Chưa đăng nhập -> Không tải danh sách user theo đúng yêu cầu Problem 1
    if (!currentUser) {
      setUsers([]);
      setLoading(false);
      setError(null);
      return;
    }

    let active = true;

    async function loadUsers() {
      try {
        setLoading(true);
        setError(null);

        const data = await fetchModel('/user/list');

        if (active) {
          setUsers(data);
        }
      } catch (err) {
        console.error('Error loading users:', err);
        if (active) {
          setError('Cannot load users from backend');
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    loadUsers();

    return () => {
      active = false;
    };
  }, [currentUser]);

  // Nếu chưa đăng nhập thì cột trái để trống không hiển thị danh sách
  if (!currentUser) {
    return null;
  }

  return (
    <div>
      <Typography variant="h6" sx={{ mb: 2 }}>
        Users
      </Typography>

      {loading && <CircularProgress size={24} />}

      {error && (
        <Alert severity="error" sx={{ mb: 2 }}>
          {error}
        </Alert>
      )}

      {!loading && !error && (
        <List component="nav" disablePadding>
          {users.map((user) => {
            const selected =
              location.pathname === `/users/${user._id}` ||
              location.pathname === `/photos/${user._id}`;

            return (
              <React.Fragment key={user._id}>
                <ListItemButton
                  component={Link}
                  to={`/users/${user._id}`}
                  selected={selected}
                >
                  <ListItemText
                    primary={`${user.first_name} ${user.last_name}`}
                  />
                </ListItemButton>

                <Divider />
              </React.Fragment>
            );
          })}
        </List>
      )}
    </div>
  );
}

export default UserList;