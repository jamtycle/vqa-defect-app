import React, { useState } from "react";
import { useAuth } from "../context/AuthContext";
import "./LoginScreen.css";

// Material UI imports
import {
  TextField,
  Button,
  Checkbox,
  FormControlLabel,
  Card,
  Typography,
  Tooltip,
} from "@mui/material";

export default function LoginScreen() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [rememberMe, setRememberMe] = useState(false);
  const { login } = useAuth();

  const handleLogin = () => {
    // For testing, allow any username/password combination
    login(username);
    //TODO (Bruno)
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

        <TextField
          label="Username"
          value={username}
          variant="outlined"
          onChange={(e) => setUsername(e.target.value)}
          className="login-input"
          autoComplete="username"
          fullWidth
        />

        <TextField
          label="Password"
          value={password}
          variant="outlined"
          type="password"
          onChange={(e) => setPassword(e.target.value)}
          className="login-input"
          autoComplete="current-password"
          fullWidth
        />

        <div className="login-row">
          <Tooltip title="Working on progress">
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
          </Tooltip>

          <Tooltip title="Working on progress">
            <button className="login-text-button">
              <span className="login-link">Forgot password?</span>
            </button>
          </Tooltip>
        </div>

        <Button
          variant="contained"
          onClick={handleLogin}
          className="login-button"
          fullWidth
        >
          Sign In
        </Button>

        <div className="login-footer">
          <Typography variant="body2" component="span">
            Don't have an account?{" "}
          </Typography>
          <Tooltip title="Working on progress">
            <button className="login-text-button">
              <span className="login-link">Sign up</span>
            </button>
          </Tooltip>
        </div>
      </Card>
    </div>
  );
}
