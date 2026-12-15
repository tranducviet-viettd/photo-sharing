import React, { useState, useEffect, useRef } from "react";
import {
  AppBar,
  Toolbar,
  Typography,
  Button,
  Box,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Alert,
} from "@mui/material";
import { useLocation, useNavigate } from "react-router-dom";

import "./styles.css";
import fetchModel from "../../lib/fetchModelData";

function TopBar({ currentUser, onLogout, onPhotoUploaded }) {
  const location = useLocation();
  const navigate = useNavigate();
  const [context, setContext] = useState("Photo Sharing App");

  // State cho hộp thoại Upload ảnh (Problem 3)
  const [openUpload, setOpenUpload] = useState(false);
  const [uploadError, setUploadError] = useState("");
  const fileInputRef = useRef(null);

  useEffect(() => {
    let active = true;

    async function loadContext() {
      if (!currentUser) {
        setContext("");
        return;
      }

      const match = location.pathname.match(/^\/(users|photos)\/([^/]+)/);
      if (match) {
        const [, viewType, targetUserId] = match;
        try {
          const u = await fetchModel(`/user/${targetUserId}`);
          if (active && u) {
            setContext(
              viewType === "photos"
                ? `Photos of ${u.first_name} ${u.last_name}`
                : `${u.first_name} ${u.last_name}`
            );
          }
        } catch {
          if (active) setContext("Photo Sharing App");
        }
      } else {
        setContext("Photo Sharing App");
      }
    }

    loadContext();
    return () => {
      active = false;
    };
  }, [location.pathname, currentUser]);

  const handleLogout = async () => {
    try {
      await fetch("/admin/logout", {
        method: "POST",
        credentials: "include",
      });
    } catch (err) {
      console.error("Logout error:", err);
    } finally {
      onLogout();
      navigate("/login-register");
    }
  };

  // Xử lý gửi file ảnh lên POST /photos/new
  const handleUploadSubmit = async (e) => {
    e.preventDefault();
    setUploadError("");

    const files = fileInputRef.current?.files;
    if (!files || files.length === 0) {
      setUploadError("Please choose an image file first!");
      return;
    }

    const formData = new FormData();
    formData.append("uploadedphoto", files[0]);

    try {
      const response = await fetch("/photos/new", {
        method: "POST",
        credentials: "include",
        body: formData,
      });

      if (!response.ok) {
        const errText = await response.text();
        setUploadError(errText || "Failed to upload photo.");
        return;
      }

      // Đóng popup, báo làm mới danh sách và nhảy thẳng tới trang ảnh của mình!
      setOpenUpload(false);
      if (onPhotoUploaded) onPhotoUploaded();
      navigate(`/photos/${currentUser._id}`);
    } catch (err) {
      setUploadError("Network error while uploading.");
    }
  };

  return (
    <>
      <AppBar className="topbar-appBar" position="absolute">
        <Toolbar sx={{ justifyContent: "space-between" }}>
          <Typography variant="h6" color="inherit">
            Trần Đức Việt
          </Typography>

          <Typography variant="h6" color="inherit">
            {context}
          </Typography>

          <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
            {currentUser ? (
              <>
                <Typography variant="subtitle1" color="inherit">
                  Hi {currentUser.first_name}
                </Typography>

                <Button
                  variant="contained"
                  color="secondary"
                  size="small"
                  onClick={() => {
                    setUploadError("");
                    setOpenUpload(true);
                  }}
                >
                  Add Photo
                </Button>

                <Button
                  variant="outlined"
                  color="inherit"
                  size="small"
                  onClick={handleLogout}
                >
                  Logout
                </Button>
              </>
            ) : (
              <Typography variant="subtitle1" color="inherit">
                Please Login
              </Typography>
            )}
          </Box>
        </Toolbar>
      </AppBar>

      {/* Hộp thoại chọn file ảnh Upload */}
      <Dialog open={openUpload} onClose={() => setOpenUpload(false)}>
        <DialogTitle>Upload New Photo</DialogTitle>
        <Box component="form" onSubmit={handleUploadSubmit}>
          <DialogContent>
            {uploadError && (
              <Alert severity="error" sx={{ mb: 2 }}>
                {uploadError}
              </Alert>
            )}
            <input type="file" accept="image/*" ref={fileInputRef} />
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setOpenUpload(false)}>Cancel</Button>
            <Button type="submit" variant="contained">
              Upload
            </Button>
          </DialogActions>
        </Box>
      </Dialog>
    </>
  );
}

export default TopBar;