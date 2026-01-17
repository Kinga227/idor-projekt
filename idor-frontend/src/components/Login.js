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
  InputAdornment,
  IconButton,
  Avatar
} from "@mui/material";
import { Visibility, VisibilityOff, LockOutlined } from "@mui/icons-material";

const Login = () => {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [statusMsg, setStatusMsg] = useState({ text: "", severity: "info" });
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    setStatusMsg({ text: "", severity: "info" });

    if (!username || !password) {
      setStatusMsg({ text: "Please fill in all fields!", severity: "error" });
      return;
    }

    try {
      const response = await api.post("/users/login", { username, password });
      if (response.data && response.data.token) {
        localStorage.setItem("user", JSON.stringify(response.data));
        navigate("/");
      }
    } catch (err) {
      let errorText = "Invalid username or password";
      if (err.response?.data) {
        errorText = typeof err.response.data === "string" 
          ? err.response.data 
          : err.response.data.message || errorText;
      }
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
        padding: 2
      }}
    >
      <Container component="main" maxWidth="xs">
        <Paper
          elevation={6}
          sx={{
            padding: 4,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            borderRadius: 5, 
            backgroundColor: "rgba(255, 255, 255, 0.9)",
            backdropFilter: "blur(10px)",
            boxShadow: "0px 10px 30px rgba(0,0,0,0.1)"
          }}
        >
          <Avatar sx={{ m: 1, bgcolor: "primary.main", width: 56, height: 56 }}>
            <LockOutlined fontSize="large" />
          </Avatar>
          
          <Typography component="h1" variant="h4" sx={{ mb: 1, fontWeight: 700, color: "#2d3436" }}>
            Welcome Back!
          </Typography>
          <Typography variant="body2" sx={{ mb: 3, color: "#636e72" }}>
            Please enter your details to sign in
          </Typography>

          {statusMsg.text && (
            <Alert 
              severity={statusMsg.severity} 
              variant="filled" 
              sx={{ width: "100%", mb: 2, borderRadius: 3 }}
            >
              {statusMsg.text}
            </Alert>
          )}

          <Box component="form" onSubmit={handleLogin} noValidate sx={{ width: "100%" }}>
            <TextField
              margin="normal"
              required
              fullWidth
              id="username"
              label="Username"
              name="username"
              autoComplete="username"
              autoFocus
              variant="outlined"
              sx={{ "& .MuiOutlinedInput-root": { borderRadius: 3 } }}
              value={username}
              onChange={(e) => setUsername(e.target.value)}
            />
            <TextField
              margin="normal"
              required
              fullWidth
              name="password"
              label="Password"
              type={showPassword ? "text" : "password"}
              id="password"
              autoComplete="current-password"
              variant="outlined"
              sx={{ "& .MuiOutlinedInput-root": { borderRadius: 3 } }}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              InputProps={{
                endAdornment: (
                  <InputAdornment position="end">
                    <IconButton
                      onClick={() => setShowPassword(!showPassword)}
                      edge="end"
                    >
                      {showPassword ? <VisibilityOff /> : <Visibility />}
                    </IconButton>
                  </InputAdornment>
                ),
              }}
            />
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
                background: "linear-gradient(45deg, #2196F3 30%, #21CBF3 90%)",
                boxShadow: "0 3px 5px 2px rgba(33, 203, 243, .3)",
              }}
            >
              Sign In
            </Button>
            
            <Box sx={{ textAlign: "center", mt: 2 }}>
              <Typography variant="body2" sx={{ color: "#636e72" }}>
                Don't have an account?{" "}
                <Link 
                  component={RouterLink} 
                  to="/register" 
                  sx={{ 
                    color: "primary.main",
                    fontWeight: "bold", 
                    textDecoration: "none",
                    "&:hover": { textDecoration: "underline" }
                  }}
                >
                  Create Account
                </Link>
              </Typography>
            </Box>
          </Box>
        </Paper>
      </Container>
    </Box>
  );
};

export default Login;