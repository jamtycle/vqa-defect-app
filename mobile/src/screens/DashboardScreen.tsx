import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import "./DashboardScreen.css";

// Material UI imports
import { Card, CardContent, Button, Typography, Divider } from "@mui/material";

export default function DashboardScreen() {
  const navigate = useNavigate();
  const [defectivePartStats, setDefectivePartStats] = useState({
    "Part A": 28,
    "Part B": 14,
  });

  const [lastProcessed, setLastProcessed] = useState({
    "Part A": new Date(),
    "Part B": new Date(),
  });

  // Detect if we're on a smaller screen
  const isSmallScreen = window.innerWidth <= 768;

  return (
    <div className="dashboard-container">
      <Typography variant="h5" className="dashboard-pageTitle">
        Dashboard
      </Typography>

      {/* Process Control Section */}
      <Card className="dashboard-section">
        <CardContent className="dashboard-cardContent">
          <Typography variant="h6" className="dashboard-sectionTitle">
            Process Control
          </Typography>
          <div
            className={`dashboard-buttonContainer ${
              isSmallScreen ? "column" : "row"
            }`}
          >
            <Button
              variant="contained"
              onClick={() =>
                navigate("/process", {
                  state: { isNewProcess: true },
                })
              }
              className="dashboard-actionButton dashboard-primaryButton"
            >
              Start New Process
            </Button>
            <Button
              variant="contained"
              onClick={() => navigate("/process")}
              className="dashboard-actionButton dashboard-secondaryButton"
            >
              Go to Process
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Statistics Section */}
      <Card className="dashboard-section">
        <CardContent className="dashboard-cardContent">
          <Typography variant="h6" className="dashboard-sectionTitle">
            Days Without Defective Parts
          </Typography>
          <div className="dashboard-statsContainer">
            {Object.entries(defectivePartStats).map(([part, days]) => (
              <div key={part} className="dashboard-statItem">
                <span className="dashboard-statLabel">{part}</span>
                <span className="dashboard-statValue">{days} days</span>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Last Processed Section */}
      <Card className="dashboard-section">
        <CardContent className="dashboard-cardContent">
          <Typography variant="h6" className="dashboard-sectionTitle">
            Last Images Processed
          </Typography>
          <div className="dashboard-statsContainer">
            {Object.entries(lastProcessed).map(([part, date]) => (
              <div key={part} className="dashboard-statItem">
                <span className="dashboard-statLabel">{part}</span>
                <span className="dashboard-statValue">
                  {date.toLocaleDateString()} {date.toLocaleTimeString()}
                </span>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
