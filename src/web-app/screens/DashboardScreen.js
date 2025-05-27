import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Card,
  CardContent,
  Typography,
  Button,
  Grid,
  Box,
} from "@mui/material";
import "./DashboardScreen.css";

const DashboardScreen = () => {
  const navigate = useNavigate();
  const [stats] = useState({
    "Part A": { days: 28, lastProcessed: new Date() },
    "Part B": { days: 14, lastProcessed: new Date() },
  });

  // Format date to show it more nicely
  const formatDate = (date) => {
    const options = {
      year: "numeric",
      month: "numeric",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
    };
    return new Intl.DateTimeFormat("en-US", options).format(date);
  };

  return (
    <div className="dashboard-container">
      <Typography variant="h5" className="dashboard-title">
        Dashboard
      </Typography>

      <Grid container spacing={3}>
        {/* Process Control Section */}
        <Grid item xs={12}>
          <Card className="dashboard-card">
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Process Control
              </Typography>
              <div className="dashboard-actions">
                <Button
                  variant="contained"
                  color="primary"
                  onClick={() =>
                    navigate("/start-process", {
                      state: { isNewProcess: true },
                    })
                  }
                >
                  Start New Process
                </Button>
                <Button
                  variant="contained"
                  color="secondary"
                  onClick={() => navigate("/process-history")}
                >
                  View Process History
                </Button>
              </div>
            </CardContent>
          </Card>
        </Grid>

        {/* Stats Section */}
        <Grid item xs={12} md={6}>
          <Card className="dashboard-card">
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Days Without Defective Parts
              </Typography>
              <div className="dashboard-stats">
                {Object.entries(stats).map(([part, data]) => (
                  <div key={part} className="stat-item">
                    <Typography variant="body1" className="stat-name">
                      {part}
                    </Typography>
                    <Typography variant="body1" className="stat-value">
                      {data.days} days
                    </Typography>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </Grid>

        {/* Last Processed Section */}
        <Grid item xs={12} md={6}>
          <Card className="dashboard-card">
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Last Images Processed
              </Typography>
              <div className="dashboard-stats-big">
                {Object.entries(stats).map(([part, data]) => (
                  <div key={part} className="processed-item">
                    <Typography variant="h6" className="part-title">
                      {part}
                    </Typography>
                    <Typography variant="body1" className="timestamp">
                      {formatDate(data.lastProcessed)}
                    </Typography>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </div>
  );
};

export default DashboardScreen;
