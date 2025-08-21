import React, { useState, useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import {
  AppBar,
  Toolbar,
  IconButton,
  Typography,
  useMediaQuery,
  Box,
  LinearProgress,
  Tooltip,
  Menu,
  MenuItem,
  ListItemText,
  Divider,
} from "@mui/material";
import "./WebHeader.css";
import { useTrainingStatus } from "../context/TrainingStatusContext";
import { useAuth } from "../context/AuthContext";
import CloseIcon from "@mui/icons-material/Close";

interface WebHeaderProps {
  onMenuToggle: () => void;
}

const WebHeader: React.FC<WebHeaderProps> = ({ onMenuToggle }) => {
  const location = useLocation();
  const navigate = useNavigate();
  const isMobile = useMediaQuery("(max-width:768px)");
  const [scrolled, setScrolled] = useState(false);
  const { status, message, resetTraining } = useTrainingStatus();
  const { user, logout } = useAuth();
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);

  // Handle scroll effect
  useEffect(() => {
    const handleScroll = () => {
      const isScrolled = window.scrollY > 10;
      if (isScrolled !== scrolled) {
        setScrolled(isScrolled);
      }
    };

    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, [scrolled]);

  const getPageTitle = (path: string) => {
    const pathSegment = path.split("/")[1] || "dashboard";

    const titles: Record<string, string> = {
      dashboard: "Dashboard",
      process: "Start New Process",
      history: "Process History",
      "part-training": "Part Training",
      reports: "Reports",
      "manage-users": "Manage Users",
      "access-logs": "Access Logs",
      login: "Login",
    };

    return titles[pathSegment] || "Dashboard";
  };

  // Status bar
  const getStatusBar = () => {
    if (status === "idle") return null;
    let color = status === "in-progress" ? "#ffb300" : "#43a047";
    let text =
      status === "in-progress"
        ? "Part training in progress..."
        : "Part training completed!";
    if (message) text = message;
    return (
      <Box
        className="training-status-bar"
        sx={{
          background: color,
          color: "#fff",
          px: 2,
          py: 0.5,
          fontWeight: 500,
          fontSize: 15,
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
        }}
      >
        <Box sx={{ display: "flex", alignItems: "center", flex: 1 }}>
          {status === "in-progress" && (
            <LinearProgress
              color="inherit"
              sx={{ flex: 1, mr: 2, background: "rgba(255,255,255,0.3)" }}
            />
          )}
          <span>{text}</span>
        </Box>
        <Tooltip title="Close notification">
          <IconButton
            size="small"
            onClick={resetTraining}
            sx={{
              color: "#fff",
              ml: 1,
              "&:hover": {
                backgroundColor: "rgba(255,255,255,0.1)",
              },
            }}
          >
            <CloseIcon fontSize="small" />
          </IconButton>
        </Tooltip>
      </Box>
    );
  };

  const handleUserMenuOpen = (event: React.MouseEvent<HTMLElement>) => {
    setAnchorEl(event.currentTarget);
  };

  const handleUserMenuClose = () => {
    setAnchorEl(null);
  };

  const handleLogout = () => {
    logout();
    handleUserMenuClose();
  };

  return (
    <>
      <AppBar
        position="sticky"
        className={`web-header ${scrolled ? "scrolled" : ""}`}
        elevation={scrolled ? 4 : 0}
      >
        <Toolbar className="header-toolbar">
          <IconButton
            color="inherit"
            aria-label="open drawer"
            onClick={onMenuToggle}
            edge="start"
            className="menu-button"
          >
            <span className="material-icons">menu</span>
          </IconButton>
          <Typography variant={isMobile ? "h6" : "h5"} className="header-title">
            {getPageTitle(location.pathname)}
          </Typography>

          {!isMobile && (
            <div className="header-actions">
              <Tooltip title="Part training notifications">
                <IconButton
                  color="inherit"
                  aria-label="notifications"
                  onClick={() => navigate("/part-training")}
                >
                  <span className="material-icons">notifications</span>
                </IconButton>
              </Tooltip>
              <IconButton
                color="inherit"
                aria-label="account"
                onClick={handleUserMenuOpen}
              >
                <span className="material-icons">account_circle</span>
              </IconButton>
              <Menu
                anchorEl={anchorEl}
                open={Boolean(anchorEl)}
                onClose={handleUserMenuClose}
                anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
                transformOrigin={{ vertical: "top", horizontal: "right" }}
              >
                <MenuItem disabled>
                  <ListItemText
                    primary={`Logged in as: ${user?.username || "Unknown"}`}
                    secondary={`Role: ${user?.role || "Unknown"}`}
                  />
                </MenuItem>
                <Divider />
                <MenuItem onClick={handleLogout}>Logout</MenuItem>
              </Menu>
            </div>
          )}
        </Toolbar>
        {getStatusBar()}
      </AppBar>
    </>
  );
};

export default WebHeader;
