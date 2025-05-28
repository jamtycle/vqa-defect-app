import { BrowserRouter, Navigate, Route, Routes } from "react-router";
import Login from "./pages/Login.tsx";
import { AuthContext, AuthProvider } from "./contexts/AuthProvider.tsx";
import MainLayout from "./components/MainLayout.tsx";

import Dashboard from "./pages/Dashboard.tsx";
import Process from "./pages/Process.tsx";
import ProcessHistory from "./pages/ProcessHistory.tsx";
import PartTraining from "./pages/PartTraining.tsx";
import DailyReport from "./pages/DailyReport.tsx";
import ManageUsers from "./pages/ManageUsers.tsx";
import AccessLog from "./pages/AccessLog.tsx";

function App() {
    return (
        <BrowserRouter>
            <AuthProvider>
                <AuthContext.Consumer>
                    {(auth) => {
                        if (!auth.user)
                            return (
                                <Routes>
                                    <Route path="/login" element={<Login />} />
                                    <Route path="*" element={<Navigate to="/login" replace />} />
                                </Routes>
                            );

                        return (
                            <Routes>
                                <Route element={<MainLayout />}>
                                    <Route path="/dashboard" element={<Dashboard />} />
                                    <Route path="/processes" element={<Process />} />
                                    <Route path="/process-history" element={<ProcessHistory />} />
                                    <Route path="/part-training" element={<PartTraining />} />
                                    <Route path="/daily-report" element={<DailyReport />} />
                                    <Route path="/manage-users" element={<ManageUsers />} />
                                    <Route path="/access-log" element={<AccessLog />} />
                                    <Route path="*" element={<Navigate to="/dashboard" replace />} />
                                </Route>
                            </Routes>
                        );
                    }}
                </AuthContext.Consumer>
            </AuthProvider>
        </BrowserRouter>
    );
}

export default App;
