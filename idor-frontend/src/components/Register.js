import { useState } from "react";
import api from "../api";
import { useNavigate, Link as RouterLink } from "react-router-dom";
import {
  Container,
  Box,
  Typography,
  TextField,
  Button,
  Alert,
  Paper,
  Link,
  Avatar,
  Grid,
} from "@mui/material";
import { PersonAddOutlined } from "@mui/icons-material";

const Register = () => {
  const [formData, setFormData] = useState({
    username: "",
    fullName: "",
    email: "",
    password: "",
    confirmPassword: "",
  });
  const [statusMsg, setStatusMsg] = useState({ text: "", severity: "info" });
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    setStatusMsg({ text: "", severity: "info" });

    if (formData.username.length < 4) {
      setStatusMsg({
        text: "Username must be at least 4 characters!",
        severity: "error",
      });
      return;
    }
    if (formData.password.length < 8) {
      setStatusMsg({
        text: "Password must be at least 8 characters!",
        severity: "error",
      });
      return;
    }
    if (formData.password !== formData.confirmPassword) {
      setStatusMsg({ text: "Passwords do not match!", severity: "error" });
      return;
    }

    try {
      await api.post("/users/register", formData);
      setStatusMsg({
        text: "Successful registration! Redirecting...",
        severity: "success",
      });
      setTimeout(() => navigate("/login"), 2000);
    } catch (err) {
      const errorText =
        typeof err.response?.data === "string"
          ? err.response.data
          : "Registration failed!";
      setStatusMsg({ text: errorText, severity: "error" });
    }
  };

  return (
    <Box
      sx={{
        minHeight: "100vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background: "linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%)",
        padding: 3,
      }}
    >
      <Container component="main" maxWidth="sm">
        <Paper
          elevation={10}
          sx={{
            padding: 4,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            borderRadius: 5,
            backgroundColor: "rgba(255, 255, 255, 0.9)",
            backdropFilter: "blur(12px)",
          }}
        >
          <Avatar
            sx={{ m: 1, bgcolor: "secondary.main", width: 56, height: 56 }}
          >
            <PersonAddOutlined fontSize="large" />
          </Avatar>

          <Typography
            component="h1"
            variant="h4"
            sx={{ mb: 1, fontWeight: 700, color: "#2d3436" }}
          >
            Join Us!
          </Typography>
          <Typography variant="body2" sx={{ mb: 3, color: "#636e72" }}>
            Create an account to start shopping
          </Typography>

          {statusMsg.text && (
            <Alert
              severity={statusMsg.severity}
              variant="filled"
              sx={{ width: "100%", mb: 3, borderRadius: 3 }}
            >
              {statusMsg.text}
            </Alert>
          )}

          <Box
            component="form"
            onSubmit={handleRegister}
            noValidate
            sx={{ width: "100%" }}
          >
            <Grid container spacing={2}>
              <Grid>
                <TextField
                  required
                  fullWidth
                  label="Full Name"
                  name="fullName"
                  value={formData.fullName}
                  onChange={handleChange}
                  sx={{ "& .MuiOutlinedInput-root": { borderRadius: 3 } }}
                />
              </Grid>
              <Grid>
                <TextField
                  required
                  fullWidth
                  label="Username"
                  name="username"
                  value={formData.username}
                  onChange={handleChange}
                  sx={{ "& .MuiOutlinedInput-root": { borderRadius: 3 } }}
                />
              </Grid>
              <Grid>
                <TextField
                  required
                  fullWidth
                  label="Email Address"
                  name="email"
                  type="email"
                  value={formData.email}
                  onChange={handleChange}
                  sx={{ "& .MuiOutlinedInput-root": { borderRadius: 3 } }}
                />
              </Grid>
              <Grid>
                <TextField
                  required
                  fullWidth
                  label="Password"
                  name="password"
                  type="password"
                  value={formData.password}
                  onChange={handleChange}
                  sx={{ "& .MuiOutlinedInput-root": { borderRadius: 3 } }}
                />
              </Grid>
              <Grid>
                <TextField
                  required
                  fullWidth
                  label="Confirm Password"
                  name="confirmPassword"
                  type="password"
                  value={formData.confirmPassword}
                  onChange={handleChange}
                  sx={{ "& .MuiOutlinedInput-root": { borderRadius: 3 } }}
                />
              </Grid>
            </Grid>

            <Button
              type="submit"
              fullWidth
              variant="contained"
              size="large"
              sx={{
                mt: 4,
                mb: 2,
                py: 1.5,
                borderRadius: 3,
                textTransform: "none",
                fontSize: "1.1rem",
                fontWeight: "bold",
                background: "linear-gradient(45deg, #667eea 30%, #764ba2 90%)",
                boxShadow: "0 3px 5px 2px rgba(118, 75, 162, .3)",
              }}
            >
              Create Account
            </Button>

            <Box sx={{ textAlign: "center", mt: 2 }}>
              <Typography variant="body2" sx={{ color: "#636e72" }}>
                Already have an account?{" "}
                <Link
                  component={RouterLink}
                  to="/login"
                  sx={{
                    color: "secondary.main",
                    fontWeight: "bold",
                    textDecoration: "none",
                  }}
                >
                  Sign In here
                </Link>
              </Typography>
            </Box>
          </Box>
        </Paper>
      </Container>
    </Box>
  );
};

export default Register;
