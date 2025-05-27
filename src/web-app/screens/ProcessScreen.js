import React, { useState, useEffect } from "react";
import { useLocation } from "react-router-dom";
import {
  Typography,
  Card,
  CardContent,
  Button,
  List,
  ListItem,
  ListItemText,
  Modal,
  Box,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Grid,
} from "@mui/material";
import "./ProcessScreen.css";

const ProcessScreen = () => {
  const location = useLocation();
  const { isNewProcess } = location.state || {};

  const [showModal, setShowModal] = useState(isNewProcess || false);
  const [selectedProcess, setSelectedProcess] = useState(null);
  const [activeProcesses, setActiveProcesses] = useState([
    { id: 1, name: "Process 1", startTime: new Date(), status: "Running" },
    {
      id: 2,
      name: "Process 2",
      startTime: new Date(Date.now() - 3600000),
      status: "Paused",
    },
  ]);

  // Mock data
  const [cameras] = useState([
    { id: "cam1", name: "Camera 1" },
    { id: "cam2", name: "Camera 2" },
  ]);

  const [parts] = useState([
    { id: "part1", name: "Part A" },
    { id: "part2", name: "Part B" },
  ]);

  const [selectedCamera, setSelectedCamera] = useState("");
  const [selectedPart, setSelectedPart] = useState("");

  const handleStartProcess = () => {
    if (!selectedCamera || !selectedPart) return;

    const newProcess = {
      id: Date.now(),
      name: `Process ${activeProcesses.length + 1}`,
      startTime: new Date(),
      status: "Running",
      camera: cameras.find((c) => c.id === selectedCamera),
      part: parts.find((p) => p.id === selectedPart),
    };

    setActiveProcesses([...activeProcesses, newProcess]);
    setSelectedProcess(newProcess);
    setShowModal(false);
  };

  const handleSelectProcess = (process) => {
    setSelectedProcess(process);
  };

  const handleFinishProcess = (id) => {
    setActiveProcesses(activeProcesses.filter((p) => p.id !== id));
    if (selectedProcess && selectedProcess.id === id) {
      setSelectedProcess(null);
    }
  };

  const formatElapsedTime = (startTime) => {
    const elapsed = Date.now() - new Date(startTime).getTime();
    const hours = Math.floor(elapsed / (1000 * 60 * 60));
    const minutes = Math.floor((elapsed % (1000 * 60 * 60)) / (1000 * 60));
    const seconds = Math.floor((elapsed % (1000 * 60)) / 1000);

    return `${hours}h ${minutes}m ${seconds}s`;
  };

  // Update elapsed time
  useEffect(() => {
    const timer = setInterval(() => {
      setActiveProcesses((prev) => [...prev]);
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  return (
    <div className="process-container">
      {/* Active Processes Panel */}
      <div className="process-sidebar">
        <Typography variant="h6" gutterBottom>
          Active Processes
        </Typography>

        <List className="process-list">
          {activeProcesses.map((process) => (
            <ListItem
              key={process.id}
              button
              selected={selectedProcess && selectedProcess.id === process.id}
              onClick={() => handleSelectProcess(process)}
              className="process-list-item"
            >
              <ListItemText
                primary={process.name}
                secondary={`Running for: ${formatElapsedTime(
                  process.startTime
                )}`}
              />
            </ListItem>
          ))}
        </List>

        <Button
          variant="contained"
          color="primary"
          fullWidth
          onClick={() => setShowModal(true)}
          className="add-process-button"
        >
          Add New Process
        </Button>
      </div>

      {/* Process Details Panel */}
      <div className="process-details">
        {selectedProcess ? (
          <Card className="details-card">
            <CardContent>
              <Typography variant="h5" gutterBottom>
                {selectedProcess.name}
              </Typography>

              <Grid container spacing={2}>
                <Grid item xs={12} md={6}>
                  <Typography variant="body1">
                    <strong>Status:</strong> {selectedProcess.status}
                  </Typography>
                  <Typography variant="body1">
                    <strong>Running for:</strong>{" "}
                    {formatElapsedTime(selectedProcess.startTime)}
                  </Typography>
                  {selectedProcess.camera && (
                    <Typography variant="body1">
                      <strong>Camera:</strong> {selectedProcess.camera.name}
                    </Typography>
                  )}
                  {selectedProcess.part && (
                    <Typography variant="body1">
                      <strong>Part:</strong> {selectedProcess.part.name}
                    </Typography>
                  )}
                </Grid>

                <Grid item xs={12} md={6}>
                  <div className="process-stats">
                    <div className="stat-box">
                      <Typography variant="h6">42</Typography>
                      <Typography variant="body2">Images Processed</Typography>
                    </div>
                    <div className="stat-box">
                      <Typography variant="h6">39</Typography>
                      <Typography variant="body2">Non-Defective</Typography>
                    </div>
                    <div className="stat-box">
                      <Typography variant="h6">3</Typography>
                      <Typography variant="body2">Defective</Typography>
                    </div>
                  </div>
                </Grid>
              </Grid>

              <div className="image-container">
                <div className="placeholder-image">
                  <Typography variant="body1">No image available</Typography>
                </div>
              </div>

              <div className="process-actions">
                <Button variant="contained" color="primary">
                  {selectedProcess.status === "Running"
                    ? "⏸️ Pause"
                    : "▶️ Resume"}
                </Button>
                <Button variant="contained" color="secondary">
                  Stop Process
                </Button>
                <Button
                  variant="contained"
                  color="error"
                  onClick={() => handleFinishProcess(selectedProcess.id)}
                >
                  Finish Process
                </Button>
              </div>
            </CardContent>
          </Card>
        ) : (
          <div className="no-selection">
            <Typography variant="h6">
              Select a process to view details
            </Typography>
          </div>
        )}
      </div>

      {/* New Process Modal */}
      <Modal open={showModal} onClose={() => setShowModal(false)}>
        <Box className="modal-content">
          <Typography variant="h6" gutterBottom>
            Start New Process
          </Typography>

          <FormControl fullWidth margin="normal">
            <InputLabel>Camera</InputLabel>
            <Select
              value={selectedCamera}
              onChange={(e) => setSelectedCamera(e.target.value)}
              label="Camera"
            >
              <MenuItem value="" disabled>
                Select Camera
              </MenuItem>
              {cameras.map((camera) => (
                <MenuItem key={camera.id} value={camera.id}>
                  {camera.name}
                </MenuItem>
              ))}
            </Select>
          </FormControl>

          <FormControl fullWidth margin="normal">
            <InputLabel>Part</InputLabel>
            <Select
              value={selectedPart}
              onChange={(e) => setSelectedPart(e.target.value)}
              label="Part"
            >
              <MenuItem value="" disabled>
                Select Part
              </MenuItem>
              {parts.map((part) => (
                <MenuItem key={part.id} value={part.id}>
                  {part.name}
                </MenuItem>
              ))}
            </Select>
          </FormControl>

          <div className="modal-actions">
            <Button onClick={() => setShowModal(false)}>Cancel</Button>
            <Button
              variant="contained"
              color="primary"
              onClick={handleStartProcess}
              disabled={!selectedCamera || !selectedPart}
            >
              Start Process
            </Button>
          </div>
        </Box>
      </Modal>
    </div>
  );
};

export default ProcessScreen;
