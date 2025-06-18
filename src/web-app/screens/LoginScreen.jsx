import React, { useState, useContext } from "react";
import {
  TextField,
  Button,
  Card,
  Typography,
  FormControlLabel,
  Checkbox,
} from "@mui/material";
import { AuthContext } from "../App";
import "./LoginScreen.css";

const LoginScreen = () => {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [rememberMe, setRememberMe] = useState(false);
  const { login } = useContext(AuthContext);

  const handleLogin = (e) => {
    e.preventDefault();

    // For testing, allow any username/password combination
    if (username) {
      login(username);
    } else {
      alert("Please enter a username");
    }
  };

  return (
    <div className="login-container">
      <Card className="login-card">
        <Typography variant="h5" className="login-title">
          Welcome
        </Typography>
        <Typography variant="body2" className="login-subtitle">
          Please sign in to continue
        </Typography>

        <form onSubmit={handleLogin}>
          <TextField
            label="Username"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            className="login-input"
            fullWidth
            margin="normal"
            required
          />

          <TextField
            label="Password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="login-input"
            fullWidth
            margin="normal"
          />

          <div className="login-options">
            <FormControlLabel
              control={
                <Checkbox
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  color="primary"
                />
              }
              label="Remember me"
            />
            <Button className="forgot-password" color="primary">
              Forgot password?
            </Button>
          </div>

          <Button
            type="submit"
            variant="contained"
            color="primary"
            className="login-button"
            fullWidth
            size="large"
          >
            Sign In
          </Button>
        </form>

        <div className="login-footer">
          <Typography variant="body2">
            Don't have an account?{" "}
            <Button color="primary" className="signup-button">
              Sign up
            </Button>
          </Typography>
        </div>
      </Card>
    </div>
  );
};

export default LoginScreen;
