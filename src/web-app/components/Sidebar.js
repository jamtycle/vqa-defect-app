import React from "react";
import { NavLink } from "react-router-dom";
import {
  Button,
  Drawer,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  Divider,
  Typography,
  Box,
} from "@mui/material";
import DashboardIcon from "@mui/icons-material/Dashboard";
import PlayCircleIcon from "@mui/icons-material/PlayCircle";
import HistoryIcon from "@mui/icons-material/History";
import PsychologyIcon from "@mui/icons-material/Psychology";
import AssessmentIcon from "@mui/icons-material/Assessment";
import SettingsIcon from "@mui/icons-material/Settings";
import SecurityIcon from "@mui/icons-material/Security";
import LogoutIcon from "@mui/icons-material/Logout";
import "./Sidebar.css";

const Sidebar = ({ isOpen, userRole, logout, onClose }) => {
  const isMobile = window.innerWidth <= 768;

  const handleLogout = (e) => {
    e.preventDefault();
    logout();
  };

  return (
    <Drawer
      variant={isMobile ? "temporary" : "permanent"}
      open={isOpen}
      onClose={onClose}
      className="sidebar"
      classes={{
        paper: `sidebar-paper ${isOpen ? "open" : "closed"}`,
      }}
    >
      <div className="sidebar-header">
        <h2 className="sidebar-title">AI Deals</h2>
        <p className="sidebar-subtitle">Surface Defect Detection</p>
      </div>

      <Divider />

      <div className="sidebar-content">
        {/* Main Section */}
        <Typography variant="subtitle2" className="sidebar-section-title">
          Main
        </Typography>
        <List className="sidebar-list">
          <ListItem
            button
            component={NavLink}
            to="/dashboard"
            onClick={isMobile ? onClose : undefined}
            className={({ isActive }) =>
              isActive ? "sidebar-item active" : "sidebar-item"
            }
          >
            <ListItemIcon>
              <DashboardIcon />
            </ListItemIcon>
            <ListItemText primary="Dashboard" />
          </ListItem>
        </List>

        {/* Analysis Section */}
        <Typography variant="subtitle2" className="sidebar-section-title">
          Analysis
        </Typography>
        <List className="sidebar-list">
          <ListItem
            button
            component={NavLink}
            to="/start-process"
            onClick={isMobile ? onClose : undefined}
            className={({ isActive }) =>
              isActive ? "sidebar-item active" : "sidebar-item"
            }
          >
            <ListItemIcon>
              <PlayCircleIcon />
            </ListItemIcon>
            <ListItemText primary="Start New Process" />
          </ListItem>

          <ListItem
            button
            component={NavLink}
            to="/process-history"
            onClick={isMobile ? onClose : undefined}
            className={({ isActive }) =>
              isActive ? "sidebar-item active" : "sidebar-item"
            }
          >
            <ListItemIcon>
              <HistoryIcon />
            </ListItemIcon>
            <ListItemText primary="Process History" />
          </ListItem>

          <ListItem
            button
            component={NavLink}
            to="/part-training"
            onClick={isMobile ? onClose : undefined}
            className={({ isActive }) =>
              isActive ? "sidebar-item active" : "sidebar-item"
            }
          >
            <ListItemIcon>
              <PsychologyIcon />
            </ListItemIcon>
            <ListItemText primary="Part Training" />
          </ListItem>
        </List>

        {/* Reports Section */}
        <Typography variant="subtitle2" className="sidebar-section-title">
          Reports
        </Typography>
        <List className="sidebar-list">
          <ListItem
            button
            component={NavLink}
            to="/daily-report"
            onClick={isMobile ? onClose : undefined}
            className={({ isActive }) =>
              isActive ? "sidebar-item active" : "sidebar-item"
            }
          >
            <ListItemIcon>
              <AssessmentIcon />
            </ListItemIcon>
            <ListItemText primary="Daily Report" />
          </ListItem>
        </List>

        {/* Configuration Section */}
        <Typography variant="subtitle2" className="sidebar-section-title">
          Configuration
        </Typography>
        <List className="sidebar-list">
          <ListItem
            button
            component={NavLink}
            to="/manage-users"
            onClick={isMobile ? onClose : undefined}
            className={({ isActive }) =>
              isActive ? "sidebar-item active" : "sidebar-item"
            }
          >
            <ListItemIcon>
              <SettingsIcon />
            </ListItemIcon>
            <ListItemText primary="Manage Users" />
          </ListItem>
        </List>

        {/* Audit Section */}
        <Typography variant="subtitle2" className="sidebar-section-title">
          Audit
        </Typography>
        <List className="sidebar-list">
          <ListItem
            button
            component={NavLink}
            to="/access-log"
            onClick={isMobile ? onClose : undefined}
            className={({ isActive }) =>
              isActive ? "sidebar-item active" : "sidebar-item"
            }
          >
            <ListItemIcon>
              <SecurityIcon />
            </ListItemIcon>
            <ListItemText primary="Access Log" />
          </ListItem>
        </List>

        {/* Spacer to ensure content doesn't overlap with footer */}
        <Box sx={{ minHeight: "60px" }} />
      </div>

      <div className="sidebar-footer">
        <Button
          variant="outlined"
          color="error"
          onClick={handleLogout}
          startIcon={<LogoutIcon />}
          fullWidth
          className="logout-button"
        >
          Logout
        </Button>
      </div>
    </Drawer>
  );
};

export default Sidebar;
