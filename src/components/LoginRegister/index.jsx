import React, { useState } from "react";
import {
  Grid,
  Paper,
  Typography,
  TextField,
  Button,
  Alert,
  Box,
  Divider,
} from "@mui/material";
import { useNavigate } from "react-router-dom";

function LoginRegister({ onLoginSuccess }) {
  const navigate = useNavigate();

  // 1. State cho cột Đăng nhập
  const [loginName, setLoginName] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  const [loginError, setLoginError] = useState("");

  // 2. State cho cột Đăng ký tài khoản mới
  const emptyRegisterForm = {
    login_name: "",
    password: "",
    confirmPassword: "",
    first_name: "",
    last_name: "",
    location: "",
    description: "",
    occupation: "",
  };
  const [regForm, setRegForm] = useState(emptyRegisterForm);
  const [regError, setRegError] = useState("");
  const [regSuccess, setRegSuccess] = useState("");

  // Xử lý Đăng nhập (POST /admin/login kèm password)
  const handleLogin = async (e) => {
    e.preventDefault();
    setLoginError("");

    if (!loginName.trim() || !loginPassword) {
      setLoginError("Please enter both login name and password.");
      return;
    }

    try {
      const response = await fetch("/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          login_name: loginName.trim(),
          password: loginPassword,
        }),
      });

      if (!response.ok) {
        const msg = await response.text();
        setLoginError(msg || "Invalid login name or password.");
        return;
      }

      const user = await response.json();
      onLoginSuccess(user);
      navigate(`/users/${user._id}`);
    } catch (err) {
      setLoginError("Network error while logging in.");
    }
  };

  // Cập nhật các ô nhập bên Form Đăng ký
  const handleRegChange = (e) => {
    const { name, value } = e.target;
    setRegForm((prev) => ({ ...prev, [name]: value }));
  };

  // Xử lý bấm nút "Register Me" (POST /user)
  const handleRegister = async (e) => {
    e.preventDefault();
    setRegError("");
    setRegSuccess("");

    // Kiểm tra chi tiết từng lỗi để báo cụ thể cho người dùng theo đúng đề bài
    if (!regForm.login_name.trim()) {
      setRegError("Login Name is required.");
      return;
    }
    if (!regForm.password) {
      setRegError("Password is required.");
      return;
    }
    if (regForm.password !== regForm.confirmPassword) {
      setRegError("The two passwords do not match! Please type again.");
      return;
    }
    if (!regForm.first_name.trim()) {
      setRegError("First Name is required.");
      return;
    }
    if (!regForm.last_name.trim()) {
      setRegError("Last Name is required.");
      return;
    }

    try {
      const response = await fetch("/user", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          login_name: regForm.login_name.trim(),
          password: regForm.password,
          first_name: regForm.first_name.trim(),
          last_name: regForm.last_name.trim(),
          location: regForm.location,
          description: regForm.description,
          occupation: regForm.occupation,
        }),
      });

      if (!response.ok) {
        const errMsg = await response.text();
        setRegError(errMsg || "Registration failed.");
        return;
      }

      const createdUser = await response.json();
      setRegSuccess(
        `User "${createdUser.login_name}" registered successfully! You can now log in.`
      );
      // Xóa trắng toàn bộ các ô input sau khi đăng ký thành công!
      setRegForm(emptyRegisterForm);
    } catch (err) {
      setRegError("Network error while registering.");
    }
  };

  return (
    <Box sx={{ p: 2 }}>
      <Grid container spacing={3}>
        {/* CỘT TRÁI: LOGIN */}
        <Grid item xs={12} md={5}>
          <Paper elevation={2} sx={{ p: 3 }}>
            <Typography variant="h5" gutterBottom>
              Login
            </Typography>
            <Divider sx={{ mb: 2 }} />

            {loginError && (
              <Alert severity="error" sx={{ mb: 2 }}>
                {loginError}
              </Alert>
            )}

            <Box component="form" onSubmit={handleLogin}>
              <TextField
                label="Login Name"
                fullWidth
                margin="normal"
                value={loginName}
                onChange={(e) => setLoginName(e.target.value)}
              />

              <TextField
                label="Password"
                type="password"
                fullWidth
                margin="normal"
                value={loginPassword}
                onChange={(e) => setLoginPassword(e.target.value)}
              />

              <Button
                type="submit"
                variant="contained"
                fullWidth
                sx={{ mt: 2 }}
              >
                Login
              </Button>
            </Box>
          </Paper>
        </Grid>

        {/* CỘT PHẢI: REGISTRATION */}
        <Grid item xs={12} md={7}>
          <Paper elevation={2} sx={{ p: 3 }}>
            <Typography variant="h5" gutterBottom>
              Register New Account
            </Typography>
            <Divider sx={{ mb: 2 }} />

            {regError && (
              <Alert severity="error" sx={{ mb: 2 }}>
                {regError}
              </Alert>
            )}

            {regSuccess && (
              <Alert severity="success" sx={{ mb: 2 }}>
                {regSuccess}
              </Alert>
            )}

            <Box component="form" onSubmit={handleRegister}>
              <TextField
                label="Login Name *"
                name="login_name"
                fullWidth
                margin="dense"
                value={regForm.login_name}
                onChange={handleRegChange}
              />

              <Grid container spacing={2}>
                <Grid item xs={12} sm={6}>
                  <TextField
                    label="Password *"
                    name="password"
                    type="password"
                    fullWidth
                    margin="dense"
                    value={regForm.password}
                    onChange={handleRegChange}
                  />
                </Grid>
                <Grid item xs={12} sm={6}>
                  <TextField
                    label="Verify Password *"
                    name="confirmPassword"
                    type="password"
                    fullWidth
                    margin="dense"
                    value={regForm.confirmPassword}
                    onChange={handleRegChange}
                  />
                </Grid>
                <Grid item xs={12} sm={6}>
                  <TextField
                    label="First Name *"
                    name="first_name"
                    fullWidth
                    margin="dense"
                    value={regForm.first_name}
                    onChange={handleRegChange}
                  />
                </Grid>
                <Grid item xs={12} sm={6}>
                  <TextField
                    label="Last Name *"
                    name="last_name"
                    fullWidth
                    margin="dense"
                    value={regForm.last_name}
                    onChange={handleRegChange}
                  />
                </Grid>
              </Grid>

              <TextField
                label="Location"
                name="location"
                fullWidth
                margin="dense"
                value={regForm.location}
                onChange={handleRegChange}
              />

              <TextField
                label="Occupation"
                name="occupation"
                fullWidth
                margin="dense"
                value={regForm.occupation}
                onChange={handleRegChange}
              />

              <TextField
                label="Description"
                name="description"
                fullWidth
                multiline
                rows={2}
                margin="dense"
                value={regForm.description}
                onChange={handleRegChange}
              />

              <Button
                type="submit"
                variant="contained"
                color="secondary"
                fullWidth
                sx={{ mt: 2 }}
              >
                Register Me
              </Button>
            </Box>
          </Paper>
        </Grid>
      </Grid>
    </Box>
  );
}

export default LoginRegister;