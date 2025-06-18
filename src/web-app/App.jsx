import React, { useState, useEffect } from "react";
import {
    BrowserRouter as Router,
    Routes,
    Route,
    Navigate,
    useNavigate,
} from "react-router-dom";
import { ThemeProvider, createTheme } from "@mui/material/styles";
import CssBaseline from "@mui/material/CssBaseline";

// Components
import LoginScreen from "./screens/LoginScreen";
import DashboardScreen from "./screens/DashboardScreen";
import PartTrainingScreen from "./screens/PartTrainingScreen";
import ProcessScreen from "./screens/ProcessScreen";
import ProcessHistoryScreen from "./screens/ProcessHistoryScreen";
import DailyReportScreen from "./screens/DailyReportScreen";
import ManageUsersScreen from "./screens/ManageUsersScreen";
import AccessLogScreen from "./screens/AccessLogScreen";
import Header from "./components/Header";
import Sidebar from "./components/Sidebar";

// CSS
import "./App.css";

const theme = createTheme({
    palette: {
        primary: {
            main: "#5F46BD",
        },
        secondary: {
            main: "#4CAF50",
        },
    },
    typography: {
        fontFamily: '"Roboto", "Helvetica", "Arial", sans-serif',
    },
});

export const AuthContext = React.createContext();

const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);

    useEffect(() => {
        localStorage.removeItem("user");
        setUser(null);

        // Comment out the previous auto-login code
        /*
        // Check if user was previously logged in
        const savedUser = localStorage.getItem("user");
        if (savedUser) {
          try {
            setUser(JSON.parse(savedUser));
          } catch (e) {
            console.error("Error parsing stored user:", e);
          }
        }
        */
    }, []);

    const login = (username) => {
        const role = username.toLowerCase().includes("admin")
            ? "admin"
            : username.toLowerCase().includes("super")
                ? "supervisor"
                : "operator";

        const userData = { username, role };

        // Save user to localStorage
        localStorage.setItem("user", JSON.stringify(userData));
        setUser(userData);
    };

    const logout = () => {
        localStorage.removeItem("user");
        setUser(null);
    };

    return (
        <AuthContext.Provider value={{ user, login, logout }}>
            {children}
        </AuthContext.Provider>
    );
};

function App() {
    const [sidebarOpen, setSidebarOpen] = useState(window.innerWidth > 768);

    const toggleSidebar = () => {
        setSidebarOpen(!sidebarOpen);
    };

    const closeSidebar = () => {
        if (window.innerWidth <= 768) {
            setSidebarOpen(false);
        }
    };

    return (
        <ThemeProvider theme={theme}>
            <CssBaseline />
            <AuthProvider>
                <AuthContext.Consumer>
                    {({ user, logout }) => (
                        <div className="app-container">
                            {!user ? (
                                <Router>
                                    <Routes>
                                        <Route path="/login" element={<LoginScreen />} />
                                        <Route
                                            path="*"
                                            element={<Navigate to="/login" replace />}
                                        />
                                    </Routes>
                                </Router>
                            ) : (
                                <Router>
                                    <Header onMenuToggle={toggleSidebar} />
                                    <div className="main-container">
                                        <Sidebar
                                            isOpen={sidebarOpen}
                                            userRole={user.role}
                                            logout={logout}
                                            onClose={closeSidebar}
                                        />
                                        <main
                                            className={`content-area ${sidebarOpen && window.innerWidth > 768
                                                    ? "sidebar-open"
                                                    : ""
                                                }`}
                                        >
                                            <Routes>
                                                <Route
                                                    path="/dashboard"
                                                    element={<DashboardScreen />}
                                                />
                                                <Route
                                                    path="/start-process"
                                                    element={<ProcessScreen />}
                                                />
                                                <Route
                                                    path="/process-history"
                                                    element={<ProcessHistoryScreen />}
                                                />
                                                <Route
                                                    path="/part-training"
                                                    element={<PartTrainingScreen />}
                                                />
                                                <Route
                                                    path="/daily-report"
                                                    element={<DailyReportScreen />}
                                                />
                                                <Route
                                                    path="/manage-users"
                                                    element={<ManageUsersScreen />}
                                                />
                                                <Route
                                                    path="/access-log"
                                                    element={<AccessLogScreen />}
                                                />
                                                <Route
                                                    path="*"
                                                    element={<Navigate to="/dashboard" replace />}
                                                />
                                            </Routes>
                                        </main>
                                    </div>
                                </Router>
                            )}
                        </div>
                    )}
                </AuthContext.Consumer>
            </AuthProvider>
        </ThemeProvider>
    );
}

export default App;
