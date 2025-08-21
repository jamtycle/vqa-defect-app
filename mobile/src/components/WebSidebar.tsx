import React, { useEffect, useRef } from "react";
import { NavLink, useLocation } from "react-router-dom";
import { Role } from "../context/AuthContext";
import "./WebSidebar.css";

// Material UI imports
import {
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  Divider,
  Button,
  useMediaQuery,
  Backdrop,
} from "@mui/material";

interface NavItemProps {
  to: string;
  icon: string;
  label: string;
  onClick?: () => void;
}

// Custom NavItem to work around TypeScript issues with NavLink
const NavItem: React.FC<NavItemProps> = ({ to, icon, label, onClick }) => {
  return (
    <div className="nav-item-container">
      <NavLink
        to={to}
        className={({ isActive }) =>
          isActive ? "sidebar-item active" : "sidebar-item"
        }
        onClick={onClick}
      >
        <div className="nav-item-content">
          <span className="material-icons nav-icon">{icon}</span>
          <span className="nav-label">{label}</span>
        </div>
      </NavLink>
    </div>
  );
};

interface WebSidebarProps {
  userRole: Role;
  logout: () => void;
  isOpen: boolean;
  onClose?: () => void;
}

const WebSidebar: React.FC<WebSidebarProps> = ({
  userRole,
  logout,
  isOpen,
  onClose,
}) => {
  const location = useLocation();
  const isMobile = useMediaQuery("(max-width:768px)");
  const sidebarRef = useRef<HTMLDivElement>(null);

  // Close sidebar when clicking outside on mobile
  useEffect(() => {
    if (!isMobile) return;

    const handleClickOutside = (event: MouseEvent) => {
      if (
        isOpen &&
        sidebarRef.current &&
        !sidebarRef.current.contains(event.target as Node) &&
        onClose
      ) {
        onClose();
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [isOpen, isMobile, onClose]);

  // For mobile devices, add a backdrop
  const renderBackdrop = () => {
    if (!isMobile || !isOpen) return null;

    return (
      <Backdrop
        open={isOpen}
        onClick={onClose}
        sx={{ zIndex: 1100, backgroundColor: "rgba(0,0,0,0.5)" }}
      />
    );
  };

  const handleNavItemClick = isMobile && onClose ? onClose : undefined;

  return (
    <>
      {renderBackdrop()}
      <div
        ref={sidebarRef}
        className={`web-sidebar ${isOpen ? "open" : "closed"} ${
          isMobile ? "mobile" : ""
        }`}
      >
        <div className="sidebar-header">
          <h2 className="sidebar-title">AI Deals</h2>
          <p className="sidebar-subtitle">Surface Defect Detection</p>
        </div>

        <Divider />

        <div className="sidebar-content">
          {/* Main */}
          <div className="sidebar-section">
            <h3 className="section-header">Main</h3>
            <List>
              <NavItem
                to="/dashboard"
                icon="dashboard"
                label="Dashboard"
                onClick={handleNavItemClick}
              />
            </List>
          </div>

          {/* Analysis */}
          <div className="sidebar-section">
            <h3 className="section-header">Analysis</h3>
            <List>
              <NavItem
                to="/process"
                icon="play_circle"
                label="Start New Process"
                onClick={handleNavItemClick}
              />
              <NavItem
                to="/history"
                icon="history"
                label="Process History"
                onClick={handleNavItemClick}
              />
              <NavItem
                to="/part-training"
                icon="psychology"
                label="Part Training"
                onClick={handleNavItemClick}
              />
            </List>
          </div>

          {/* Reports */}
          {["supervisor", "admin"].includes(userRole) && (
            <div className="sidebar-section">
              <h3 className="section-header">Reports</h3>
              <List>
                <NavItem
                  to="/reports"
                  icon="description"
                  label="Daily Report"
                  onClick={handleNavItemClick}
                />
              </List>
            </div>
          )}

          {/* Configuration */}
          {userRole === "admin" && (
            <div className="sidebar-section">
              <h3 className="section-header">Configuration</h3>
              <List>
                <NavItem
                  to="/manage-users"
                  icon="manage_accounts"
                  label="Manage Users"
                  onClick={handleNavItemClick}
                />
              </List>
            </div>
          )}

          {/* Audit */}
          {userRole === "admin" && (
            <div className="sidebar-section">
              <h3 className="section-header">Audit</h3>
              <List>
                <NavItem
                  to="/access-logs"
                  icon="shield"
                  label="Access Logs"
                  onClick={handleNavItemClick}
                />
              </List>
            </div>
          )}
        </div>

        <Divider />

        <div className="sidebar-footer">
          <Button
            variant="outlined"
            color="error"
            onClick={logout}
            className="logout-button"
            startIcon={<span className="material-icons">logout</span>}
          >
            Logout
          </Button>
        </div>
      </div>
    </>
  );
};

export default WebSidebar;
