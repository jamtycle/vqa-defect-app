import React, { useState } from "react";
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
  TextField,
  FormControlLabel,
  Checkbox,
  Grid,
} from "@mui/material";
import "./PartTrainingScreen.css";

const PartTrainingScreen = () => {
  const [showModal, setShowModal] = useState(false);
  const [selectedPart, setSelectedPart] = useState(null);
  const [partList, setPartList] = useState([
    { id: "part1", name: "Part A", active: true },
    { id: "part2", name: "Part B", active: true },
    { id: "part3", name: "Part C", active: false },
  ]);

  // Form state
  const [newPartName, setNewPartName] = useState("");
  const [isActive, setIsActive] = useState(true);

  const handleCreatePart = () => {
    if (!newPartName) return;

    const newPart = {
      id: `part${Date.now()}`,
      name: newPartName,
      active: isActive,
    };

    setPartList([...partList, newPart]);
    setSelectedPart(newPart);
    setShowModal(false);

    // Reset form
    setNewPartName("");
    setIsActive(true);
  };

  const handleSelectPart = (part) => {
    setSelectedPart(part);
  };

  return (
    <div className="part-training-container">
      {/* Parts List Panel */}
      <div className="parts-sidebar">
        <Typography variant="h6" gutterBottom>
          Parts
        </Typography>

        <List className="parts-list">
          {partList.map((part) => (
            <ListItem
              key={part.id}
              button
              selected={selectedPart && selectedPart.id === part.id}
              onClick={() => handleSelectPart(part)}
              className={`part-list-item ${!part.active ? "inactive" : ""}`}
            >
              <ListItemText
                primary={part.name}
                secondary={part.active ? "Active" : "Inactive"}
              />
            </ListItem>
          ))}
        </List>

        <Button
          variant="contained"
          color="primary"
          fullWidth
          onClick={() => setShowModal(true)}
          className="add-part-button"
        >
          Create New Part
        </Button>
      </div>

      {/* Part Details Panel */}
      <div className="part-details">
        {selectedPart ? (
          <Card className="details-card">
            <CardContent>
              <Typography variant="h5" gutterBottom>
                {selectedPart.name}
              </Typography>
              <Typography variant="body1" gutterBottom>
                Status: {selectedPart.active ? "Active" : "Inactive"}
              </Typography>

              <Typography variant="h6" className="section-title">
                Training Images
              </Typography>

              <div className="image-gallery">
                <div className="gallery-placeholder">
                  <Typography variant="body1">
                    No training images available
                  </Typography>
                </div>
              </div>

              <Button
                variant="contained"
                color="primary"
                className="upload-button"
              >
                Upload Training Images
              </Button>
            </CardContent>
          </Card>
        ) : (
          <div className="no-selection">
            <Typography variant="h6">Select a part to view details</Typography>
          </div>
        )}
      </div>

      {/* New Part Modal */}
      <Modal open={showModal} onClose={() => setShowModal(false)}>
        <Box className="modal-content">
          <Typography variant="h6" gutterBottom>
            Create New Part
          </Typography>

          <TextField
            label="Part Name"
            value={newPartName}
            onChange={(e) => setNewPartName(e.target.value)}
            fullWidth
            margin="normal"
            required
          />

          <FormControlLabel
            control={
              <Checkbox
                checked={isActive}
                onChange={(e) => setIsActive(e.target.checked)}
                color="primary"
              />
            }
            label="Active"
          />

          <div className="modal-actions">
            <Button onClick={() => setShowModal(false)}>Cancel</Button>
            <Button
              variant="contained"
              color="primary"
              onClick={handleCreatePart}
              disabled={!newPartName}
            >
              Create Part
            </Button>
          </div>
        </Box>
      </Modal>
    </div>
  );
};

export default PartTrainingScreen;
