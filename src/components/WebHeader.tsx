import React, { useState, useEffect } from "react";
import { useLocation } from "react-router-dom";
import {
  AppBar,
  Toolbar,
  IconButton,
  Typography,
  useMediaQuery,
} from "@mui/material";
import "./WebHeader.css";

interface WebHeaderProps {
  onMenuToggle: () => void;
}

const WebHeader: React.FC<WebHeaderProps> = ({ onMenuToggle }) => {
  const location = useLocation();
  const isMobile = useMediaQuery("(max-width:768px)");
  const [scrolled, setScrolled] = useState(false);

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

  // Convert path to title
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

  return (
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
            <IconButton color="inherit" aria-label="notifications">
              <span className="material-icons">notifications</span>
            </IconButton>
            <IconButton color="inherit" aria-label="account">
              <span className="material-icons">account_circle</span>
            </IconButton>
          </div>
        )}
      </Toolbar>
    </AppBar>
  );
};

export default WebHeader;
