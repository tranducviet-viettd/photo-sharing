import './App.css';

import React, { useState, useEffect } from "react";
import { Grid, Paper, CircularProgress, Box } from "@mui/material";
import {
  BrowserRouter as Router,
  Route,
  Routes,
  Navigate,
} from "react-router-dom";

import TopBar from "./components/TopBar";
import UserDetail from "./components/UserDetail";
import UserList from "./components/UserList";
import UserPhotos from "./components/UserPhotos";
import LoginRegister from "./components/LoginRegister";

const App = () => {
  const [currentUser, setCurrentUser] = useState(null);
  const [checkingSession, setCheckingSession] = useState(true);
  const [photoRefresh, setPhotoRefresh] = useState(0);

  // Giữ trạng thái đăng nhập khi bấm F5 tải lại trang
  useEffect(() => {
    async function checkSession() {
      try {
        const res = await fetch("/admin/current", { credentials: "include" });
        if (res.ok) {
          const user = await res.json();
          setCurrentUser(user);
        }
      } catch {
        // Chưa login
      } finally {
        setCheckingSession(false);
      }
    }
    checkSession();
  }, []);

  if (checkingSession) {
    return (
      <Box sx={{ display: "flex", justifyContent: "center", mt: 10 }}>
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Router>
      <div>
        <Grid container spacing={2}>
          <Grid item xs={12}>
            <TopBar
              currentUser={currentUser}
              onLogout={() => setCurrentUser(null)}
              onPhotoUploaded={() => setPhotoRefresh((c) => c + 1)}
            />
          </Grid>

          <div className="main-topbar-buffer" />

          <Grid item sm={3}>
            <Paper className="main-grid-item">
              <UserList currentUser={currentUser} />
            </Paper>
          </Grid>

          <Grid item sm={9}>
            <Paper className="main-grid-item">
              <Routes>
                <Route
                  path="/login-register"
                  element={
                    currentUser ? (
                      <Navigate to={`/users/${currentUser._id}`} replace />
                    ) : (
                      <LoginRegister onLoginSuccess={setCurrentUser} />
                    )
                  }
                />

                <Route
                  path="/users/:userId"
                  element={
                    currentUser ? (
                      <UserDetail />
                    ) : (
                      <Navigate to="/login-register" replace />
                    )
                  }
                />

                <Route
                  path="/photos/:userId"
                  element={
                    currentUser ? (
                      <UserPhotos photoRefresh={photoRefresh}/>
                    ) : (
                      <Navigate to="/login-register" replace />
                    )
                  }
                />

                <Route
                  path="/users"
                  element={
                    currentUser ? (
                      <UserList currentUser={currentUser} />
                    ) : (
                      <Navigate to="/login-register" replace />
                    )
                  }
                />

                {/* Bất kỳ link nào khác cũng tự đẩy về LoginRegister nếu chưa đăng nhập */}
                <Route
                  path="*"
                  element={
                    currentUser ? (
                      <Navigate to={`/users/${currentUser._id}`} replace />
                    ) : (
                      <Navigate to="/login-register" replace />
                    )
                  }
                />
              </Routes>
            </Paper>
          </Grid>
        </Grid>
      </div>
    </Router>
  );
};

export default App;