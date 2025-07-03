import React from "react";
import { AuthProvider } from "./context/AuthContext";
import { TrainingStatusProvider } from "./context/TrainingStatusContext";
import AppRouter from "./navigation/AppRouter";
import { ThemeProvider, createTheme } from "@mui/material/styles";
import CssBaseline from "@mui/material/CssBaseline";
import "./WebApp.css";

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

export default function WebApp() {
  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <div className="web-app-container">
        <AuthProvider>
          <TrainingStatusProvider>
            <AppRouter />
          </TrainingStatusProvider>
        </AuthProvider>
      </div>
    </ThemeProvider>
  );
}
