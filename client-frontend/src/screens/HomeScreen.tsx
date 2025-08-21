import React, { useEffect, useState } from "react";
import {
  Box,
  Typography,
  Button,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Paper,
  Grid,
  Card,
  CardContent,
  Tooltip,
} from "@mui/material";
import { useAuth } from "../context/AuthContext";
import { useNavigate } from "react-router-dom";
import "./HomeScreen.css";

const HomeScreen = () => {
  const { logout } = useAuth();
  const navigate = useNavigate();
  const [camera, setCamera] = useState("");
  const [part, setPart] = useState("");

  const recentImages = [
    { id: "1", name: "Part A" },
    { id: "2", name: "Part B" },
  ];

  const noDefectDays = [
    { name: "Part A", days: 28 },
    { name: "Part B", days: 14 },
  ];

  const handleStartProcess = () => {
    navigate("/process");
  };

  const handleTrainPart = () => {
    navigate("/part-training");
  };

  return (
    <Box className="home-screen">
      <Typography variant="h4" className="page-title">
        Home
      </Typography>

      {/* Selectors + Button */}
      <Box
        className="main-controls"
        sx={{ display: "flex", gap: 3, flexWrap: "wrap", mb: 3 }}
      >
        <Box sx={{ flex: "1 1 60%", minWidth: "300px" }}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Process Configuration
              </Typography>
              <Box sx={{ display: "flex", gap: 2, flexWrap: "wrap" }}>
                <Box sx={{ flex: "1 1 200px" }}>
                  <FormControl fullWidth>
                    <InputLabel>Camera Selector</InputLabel>
                    <Select
                      value={camera}
                      label="Camera Selector"
                      onChange={(e) => setCamera(e.target.value)}
                    >
                      <MenuItem value="">Select Camera</MenuItem>
                      <MenuItem value="cam1">Camera 1</MenuItem>
                      <MenuItem value="cam2">Camera 2</MenuItem>
                    </Select>
                  </FormControl>
                </Box>
                <Box sx={{ flex: "1 1 200px" }}>
                  <FormControl fullWidth>
                    <InputLabel>Part Selector</InputLabel>
                    <Select
                      value={part}
                      label="Part Selector"
                      onChange={(e) => setPart(e.target.value)}
                    >
                      <MenuItem value="">Select Part</MenuItem>
                      <MenuItem value="partA">Part A</MenuItem>
                      <MenuItem value="partB">Part B</MenuItem>
                    </Select>
                  </FormControl>
                </Box>
              </Box>
            </CardContent>
          </Card>
        </Box>
        <Box sx={{ flex: "1 1 200px" }}>
          <Box
            className="action-buttons"
            sx={{ display: "flex", flexDirection: "column", gap: 2 }}
          >
            <Tooltip title="Start a new process for part inspection">
              <Button
                variant="contained"
                color="primary"
                size="large"
                fullWidth
                onClick={handleStartProcess}
                className="process-button"
              >
                Start new process
              </Button>
            </Tooltip>
            <Tooltip title="Train a new part for defect detection">
              <Button
                variant="outlined"
                color="secondary"
                size="large"
                fullWidth
                onClick={handleTrainPart}
                className="train-button"
              >
                Train new part
              </Button>
            </Tooltip>
          </Box>
        </Box>
      </Box>

      {/* Days Without Defects */}
      <Card className="section-card">
        <CardContent>
          <Typography variant="h6" gutterBottom>
            Days without defective parts
          </Typography>
          <Box className="table-container">
            {noDefectDays.map((item, index) => (
              <Box key={index} className="table-row">
                <Typography className="table-cell">{item.name}</Typography>
                <Typography className="table-cell">{item.days} days</Typography>
              </Box>
            ))}
          </Box>
        </CardContent>
      </Card>

      {/* Last Images */}
      <Card className="section-card">
        <CardContent>
          <Typography variant="h6" gutterBottom>
            Last images processed
          </Typography>
          <Box className="table-container">
            {recentImages.map((item) => (
              <Box key={item.id} className="table-row">
                <Typography className="table-cell">{item.name}</Typography>
              </Box>
            ))}
          </Box>
        </CardContent>
      </Card>
    </Box>
  );
};

export default HomeScreen;
