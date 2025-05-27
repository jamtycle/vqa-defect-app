import React from "react";
import { useLocation } from "react-router-dom";
import { AppBar, Toolbar, IconButton, Typography } from "@mui/material";
import MenuIcon from "@mui/icons-material/Menu";
import "./Header.css";

const Header = ({ onMenuToggle }) => {
  const location = useLocation();

  // Convert path to title
  const getPageTitle = () => {
    const pathSegment = location.pathname.split("/")[1] || "dashboard";

    const titles = {
      dashboard: "Dashboard",
      "start-process": "Start New Process",
      "process-history": "Process History",
      "part-training": "Part Training",
      "daily-report": "Daily Report",
      "manage-users": "Manage Users",
      "access-log": "Access Log",
    };

    return titles[pathSegment] || "Dashboard";
  };

  return (
    <AppBar position="sticky" className="header">
      <Toolbar>
        <IconButton
          color="inherit"
          aria-label="open drawer"
          onClick={onMenuToggle}
          edge="start"
          className="menu-button"
        >
          <MenuIcon />
        </IconButton>
        <Typography variant="h6" className="header-title">
          {getPageTitle()}
        </Typography>
      </Toolbar>
    </AppBar>
  );
};

export default Header;
