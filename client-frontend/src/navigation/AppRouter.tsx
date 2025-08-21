import React, { useState, useEffect } from "react";
import {
  BrowserRouter as Router,
  Routes,
  Route,
  Navigate,
} from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { TrainingStatusProvider } from "../context/TrainingStatusContext";

// Screen imports
import LoginScreen from "../screens/LoginScreen";
import ProcessScreen from "../screens/ProcessScreen";
import HistoryScreen from "../screens/HistoryScreen";
import ReportsScreen from "../screens/ReportsScreen";
import ManageUsersScreen from "../screens/ManageUsersScreen";
import AccessLogsScreen from "../screens/AccessLogsScreen";
import DashboardScreen from "../screens/DashboardScreen";
import PartTrainingScreen from "../screens/PartTrainingScreen";

// Components
import WebSidebar from "../components/WebSidebar";
import WebHeader from "../components/WebHeader";

// CSS
import "./AppRouter.css";

const AppRouter: React.FC = () => {
  const { user, logout } = useAuth();
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [isMobile, setIsMobile] = useState(window.innerWidth < 768);

  // Handle window resize for responsive design
  useEffect(() => {
    const handleResize = () => {
      const mobile = window.innerWidth < 768;
      setIsMobile(mobile);

      // Auto-close sidebar on mobile
      if (mobile && sidebarOpen) {
        setSidebarOpen(false);
      } else if (!mobile && !sidebarOpen) {
        setSidebarOpen(true);
      }
    };

    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, [sidebarOpen]);

  // Handle sidebar toggle
  const toggleSidebar = () => {
    setSidebarOpen(!sidebarOpen);
  };

  // Handle sidebar close (for mobile)
  const closeSidebar = () => {
    if (isMobile) {
      setSidebarOpen(false);
    }
  };

  if (!user) {
    return (
      <Router future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
        <Routes>
          <Route path="/login" element={<LoginScreen />} />
          <Route path="*" element={<Navigate to="/login" replace />} />
        </Routes>
      </Router>
    );
  }

  const isAdmin = user.role === "admin";
  const isSupervisor = ["supervisor", "admin"].includes(user.role || "");

  return (
    <TrainingStatusProvider>
      <Router future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
        <div className="app-container">
          <WebHeader onMenuToggle={toggleSidebar} />
          <div className="main-container">
            <WebSidebar
              isOpen={sidebarOpen}
              userRole={user.role || "operator"}
              logout={logout}
              onClose={closeSidebar}
            />
            <div
              className={`content-area ${
                sidebarOpen && !isMobile ? "sidebar-open" : ""
              }`}
            >
              <Routes>
                <Route path="/dashboard" element={<DashboardScreen />} />
                <Route path="/process" element={<ProcessScreen />} />
                <Route path="/history" element={<HistoryScreen />} />
                <Route path="/part-training" element={<PartTrainingScreen />} />
                {isSupervisor && (
                  <Route path="/reports" element={<ReportsScreen />} />
                )}
                <Route path="/manage-users" element={<ManageUsersScreen />} />
                {isAdmin && (
                  <Route path="/access-logs" element={<AccessLogsScreen />} />
                )}
                <Route
                  path="*"
                  element={<Navigate to="/dashboard" replace />}
                />
              </Routes>
            </div>
          </div>
        </div>
      </Router>
    </TrainingStatusProvider>
  );
};

export default AppRouter;
