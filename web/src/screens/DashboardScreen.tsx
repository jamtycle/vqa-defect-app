import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import "./DashboardScreen.css";
import {
  Card,
  CardContent,
  Button,
  Typography,
  Tooltip,
  IconButton,
} from "@mui/material";
import HelpOutlineIcon from "@mui/icons-material/HelpOutline";
import TutorialModal from "../components/TutorialModal";

export default function DashboardScreen() {
  const navigate = useNavigate();
  const [defectivePartStats] = useState({
    "Part A": 28,
    "Part B": 14,
  });
  const [lastProcessed] = useState({
    "Part A": new Date("2025-06-23T18:49:10"),
    "Part B": new Date("2025-06-23T18:49:10"),
  });

  const [tutorialOpen, setTutorialOpen] = useState(false);

  // Show tutorial on first login/registration
  useEffect(() => {
    if (!localStorage.getItem("hasSeenTutorial")) {
      setTutorialOpen(true);
      localStorage.setItem("hasSeenTutorial", "true");
    }
  }, []);

  return (
    <div className="dashboard-main-bg">
      <div
        className="dashboard-header-row"
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
        }}
      >
        <Typography variant="h4" className="dashboard-title">
          Dashboard
        </Typography>
        <Tooltip title="Show tutorial">
          <IconButton onClick={() => setTutorialOpen(true)}>
            <HelpOutlineIcon />
          </IconButton>
        </Tooltip>
      </div>
      <div className="dashboard-row">
        {/* Process Control */}
        <Card className="dashboard-card">
          <CardContent>
            <Typography variant="h6" className="dashboard-card-title">
              Process Control
            </Typography>
            <div className="dashboard-btn-group">
              <Tooltip title="Start a new process for part inspection">
                <Button
                  variant="contained"
                  className="dashboard-btn dashboard-btn-purple"
                  onClick={() =>
                    navigate("/process", { state: { isNewProcess: true } })
                  }
                >
                  Start New Process
                </Button>
              </Tooltip>
              <Tooltip title="View the history of all past processes">
                <Button
                  variant="contained"
                  className="dashboard-btn dashboard-btn-green"
                  onClick={() => navigate("/history")}
                >
                  View Process History
                </Button>
              </Tooltip>
            </div>
          </CardContent>
        </Card>
        {/* Days Without Defective Parts */}
        <Card className="dashboard-card">
          <CardContent>
            <Typography variant="h6" className="dashboard-card-title">
              Days Without Defective Parts
            </Typography>
            <div className="dashboard-list">
              {Object.entries(defectivePartStats).map(([part, days]) => (
                <div className="dashboard-list-row" key={part}>
                  <span>{part}</span>
                  <span className="dashboard-link">{days} days</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
        {/* Last Images Processed */}
        <Card className="dashboard-card">
          <CardContent>
            <Typography variant="h6" className="dashboard-card-title">
              Last Images Processed
            </Typography>
            <div className="dashboard-list">
              {Object.entries(lastProcessed).map(([part, date]) => (
                <div className="dashboard-last-img-card" key={part}>
                  <div className="dashboard-last-img-title">{part}</div>
                  <div className="dashboard-last-img-date">
                    {date.toLocaleDateString()} {date.toLocaleTimeString()}
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
      <TutorialModal
        open={tutorialOpen}
        onClose={() => setTutorialOpen(false)}
      />
    </div>
  );
}
