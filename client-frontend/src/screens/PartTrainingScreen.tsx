import { executeGQL, GQLEdge } from "../apis/Graphql";
import React, { useEffect, useState, ChangeEvent, useRef } from "react";
import "./PartTrainingScreen.css";

import {
  Button,
  Checkbox,
  TextField,
  Modal,
  Tooltip,
  Box,
  LinearProgress,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  Alert,
  Snackbar,
} from "@mui/material";
import { useTrainingStatus, ModelType } from "../context/TrainingStatusContext";
import { trainingApi } from "../services/api";

interface Part {
  nodeId: string;
  part_name: string;
  active: boolean;
}

export default function PartTrainingScreen() {
  const filePicker = useRef<HTMLInputElement>(null);
  const [showSelectionModal, setShowSelectionModal] = useState(false);
  const [selectedModelType, setSelectedModelType] =
    useState<ModelType>("RESNET");
  const [showNotification, setShowNotification] = useState(false);
  const [notificationMessage, setNotificationMessage] = useState("");
  const [selectedLabel, setSelectedLabel] = useState<string>("defective");

  const trainingUUID = useRef<string | null>(null);
  const pollingTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  const [partList, setPartList] = useState<GQLEdge<Part>[]>([]);
  const [selectedPart, setSelectedPart] = useState<Part>();
  const [newPartName, setNewPartName] = useState("");
  const [isActive, setIsActive] = useState(true);

  const {
    setStatus,
    status,
    message,
    progress,
    setProgress,
    setModelType,
    resetTraining,
  } = useTrainingStatus();

  const handleCreatePart = async () => {
    if (!newPartName.trim()) {
      setNotificationMessage("Please enter a part name");
      setShowNotification(true);
      return;
    }

    try {
      const query = `mutation {
        insertIntopartsCollection(objects: [{
          part_name: "${newPartName.trim()}",
          active: ${isActive}
        }]) {
          records {
            nodeId
            part_name
            active
          }
        }
      }`;

      const response = await executeGQL<"insertIntopartsCollection">({
        query,
      });

      if (response.records && response.records.length > 0) {
        const newPart = response.records[0] as unknown as Part;
        // Add the new part to the list
        setPartList((prev) => [...prev, { node: newPart }]);

        // Reset form and close modal
        setNewPartName("");
        setIsActive(true);
        setShowSelectionModal(false);

        setNotificationMessage("Part created successfully!");
        setShowNotification(true);
      } else {
        throw new Error("Failed to create part");
      }
    } catch (error) {
      console.error("Error creating part:", error);
      setNotificationMessage("Failed to create part. Please try again.");
      setShowNotification(true);
    }
  };

  const handleProcessSelect = (part: Part) => {
    setSelectedPart(part);
  };

  const pollTrainingStatus = async () => {
    if (!trainingUUID.current) return;

    try {
      const response = await trainingApi.checkTrainingStatus(
        trainingUUID.current,
        selectedModelType
      );

      const { progress: currentProgress, state } = response.data;
      setProgress(currentProgress);

      // Update status message based on state
      let statusMessage = "";
      switch (state) {
        case "preparing":
          statusMessage = "Preparing training data...";
          break;
        case "training":
          statusMessage = `Training ${selectedModelType} model... ${Math.round(
            currentProgress
          )}%`;
          break;
        case "finalizing":
        case "updating":
          statusMessage = "Finalizing training...";
          break;
        case "cleaning":
          statusMessage = "Cleaning up...";
          break;
        default:
          statusMessage = `Training in progress... ${Math.round(
            currentProgress
          )}%`;
      }
      setStatus("in-progress", statusMessage);

      // Continue polling if not complete
      if (currentProgress < 100) {
        pollingTimeoutRef.current = setTimeout(pollTrainingStatus, 2000);
      }
    } catch (error: any) {
      if (error.response?.status === 404) {
        // Training completed
        setProgress(100);
        setStatus(
          "completed",
          `${selectedModelType} model training completed!`
        );
        setNotificationMessage(
          `${selectedModelType} model training completed successfully!`
        );
        setShowNotification(true);
        trainingUUID.current = null;

        new Notification("AIDeals - Part Training", {
          body: `Part ${selectedPart?.part_name} with ${selectedModelType} training completed successfully!`,
        });
      } else {
        console.error("Training status check failed:", error);
        setStatus("error", "Failed to check training status");
        trainingUUID.current = null;
      }
    }
  };

  const handleTrainModel = async () => {
    if (!selectedPart) {
      setNotificationMessage("Please select a part first");
      setShowNotification(true);
      return;
    }

    try {
      setModelType(selectedModelType);
      setStatus("in-progress", "Starting training...");
      setProgress(0);

      const part_id = JSON.parse(atob(selectedPart.nodeId)).at(-1);
      const response = await trainingApi.startTraining(
        part_id,
        selectedModelType
      );

      trainingUUID.current = response.data.uuid;
      setProgress(response.data.progress || 0);

      // Start polling
      pollingTimeoutRef.current = setTimeout(pollTrainingStatus, 8000);
    } catch (error: any) {
      console.error("Training start failed:", error);
      setStatus("error", "Failed to start training");
      setNotificationMessage("Failed to start training. Please try again.");
      setShowNotification(true);
      resetTraining();
    }
  };

  // Cleanup polling on unmount
  useEffect(() => {
    return () => {
      if (pollingTimeoutRef.current) {
        clearTimeout(pollingTimeoutRef.current);
      }
    };
  }, []);

  useEffect(() => {
    executeGQL<"partsCollection">({
      query: `query {
                        partsCollection {
                            edges {
                                node {
                                    nodeId
                                    part_name
                                    active
                                }
                            cursor
                            }
                        }
                    }`,
    })
      .then((x) => {
        setPartList(x.edges);
      })
      .catch((error) => {
        console.error("Failed to load parts:", error);
        // Add some mock parts for testing if GraphQL fails
        const mockParts = [
          {
            node: {
              nodeId: "mock-1",
              part_name: "Test Part 1",
              active: true,
            },
          },
          {
            node: {
              nodeId: "mock-2",
              part_name: "Test Part 2",
              active: true,
            },
          },
        ];
        setPartList(mockParts);
        setNotificationMessage("Using mock parts - GraphQL connection failed");
        setShowNotification(true);
      });
  }, []);

  async function handleAddTrainingImages(event: ChangeEvent<HTMLInputElement>) {
    const files = event.currentTarget.files;

    if (!files || files.length === 0) {
      setNotificationMessage("No files selected");
      setShowNotification(true);
      return;
    }

    if (!selectedPart) {
      setNotificationMessage("Please select a part first");
      setShowNotification(true);
      return;
    }

    // Validate file types (optional)
    const validTypes = ["image/jpeg", "image/jpg", "image/png", "image/webp"];
    const invalidFiles = Array.from(files).filter(
      (file) => !validTypes.includes(file.type)
    );

    if (invalidFiles.length > 0) {
      setNotificationMessage("Please select only image files (JPG, PNG, WEBP)");
      setShowNotification(true);
      return;
    }

    try {
      // Extract part_id from nodeId (same way as in handleTrainModel)
      const part_id = JSON.parse(atob(selectedPart.nodeId)).at(-1);

      setNotificationMessage(`Uploading ${files.length} training images...`);
      setShowNotification(true);

      const response = await trainingApi.uploadTrainingImages(
        part_id,
        files,
        selectedLabel
      );

      setNotificationMessage(
        `Successfully uploaded ${files.length} training images for ${selectedPart.part_name}`
      );
      setShowNotification(true);

      // Clear the file input
      if (event.currentTarget) {
        event.currentTarget.value = "";
      }
    } catch (error: any) {
      console.error("Image upload failed:", error);
      setNotificationMessage(
        "Failed to upload training images. Please try again."
      );
      setShowNotification(true);
    }
  }

  return (
    <div className="container">
      {/* Left Panel - Parts List */}
      <div className="leftPanel">
        <h2 className="title">Parts</h2>

        <div className="partsList">
          {partList.map((part, i) => (
            <div
              key={i}
              className={`processItem ${
                selectedPart?.nodeId === part.node.nodeId
                  ? "selectedProcess"
                  : ""
              }`}
            >
              <button
                className="processButton"
                onClick={() => handleProcessSelect(part.node)}
              >
                <span className="processName">{part.node.part_name}</span>
              </button>
            </div>
          ))}
        </div>

        <Tooltip title="Create a new part for training">
          <Button
            variant="contained"
            onClick={() => setShowSelectionModal(true)}
            className="addButton"
          >
            Create new part
          </Button>
        </Tooltip>
      </div>

      <div className="rightPanel">
        <Box
          className="training-status-bar"
          sx={{
            background:
              status === "in-progress"
                ? "#ffb300"
                : status === "completed"
                ? "#43a047"
                : status === "error"
                ? "#f44336"
                : "#e0e0e0",
            color: status === "idle" ? "#666" : "#fff",
            px: 2,
            py: 1.5,
            fontWeight: 700,
            fontSize: 18,
            display: "flex",
            alignItems: "center",
            mb: 3,
            borderRadius: 2,
            letterSpacing: 0.2,
            minHeight: 44,
          }}
        >
          {status === "in-progress" && (
            <LinearProgress
              variant="determinate"
              value={progress}
              color="inherit"
              sx={{
                flex: 1,
                mr: 2,
                background: "rgba(255,255,255,0.3)",
                height: 8,
                borderRadius: 4,
                "& .MuiLinearProgress-bar": {
                  backgroundColor: "rgba(255,255,255,0.9)",
                },
              }}
            />
          )}
          <span>
            {status === "idle"
              ? "No training in progress."
              : message ||
                (status === "in-progress"
                  ? "Part training in progress..."
                  : "Part training completed!")}
          </span>
        </Box>

        <div className="imageSection">
          <h2 className="title">Training Images</h2>

          {selectedPart ? (
            <div className="partDetails">
              <h3>Selected Part: {selectedPart.part_name}</h3>

              {/* Label Selection */}
              <div
                className="labelSelectionContainer"
                style={{ marginTop: "16px" }}
              >
                <FormControl style={{ minWidth: "150px" }}>
                  <InputLabel>Image Label</InputLabel>
                  <Select
                    value={selectedLabel}
                    label="Image Label"
                    onChange={(e) => setSelectedLabel(e.target.value)}
                  >
                    <MenuItem value="defective">Defective</MenuItem>
                    <MenuItem value="no-defective">No Defective</MenuItem>
                  </Select>
                </FormControl>
              </div>
            </div>
          ) : (
            <p className="noSelection">
              Select a part to view training details
            </p>
          )}

          <Tooltip title="Add training images to the selected part">
            <Button
              variant="contained"
              onClick={() => {
                if (!selectedPart) {
                  setNotificationMessage("Please select a part first");
                  setShowNotification(true);
                  return;
                }
                filePicker.current?.click();
              }}
              className="addButton"
              disabled={!selectedPart}
              sx={{ mt: 2 }}
            >
              Add training images
            </Button>
          </Tooltip>
          <input
            ref={filePicker}
            type="file"
            multiple
            accept="image/*"
            style={{ display: "none" }}
            onChange={handleAddTrainingImages}
          />
        </div>

        {/* Model Training Section */}
        <div className="trainingSection">
          <h3 className="sectionTitle">Model Training</h3>

          {/* Model Selection */}
          <div className="modelSelectionContainer">
            <FormControl fullWidth>
              <InputLabel>Model Type</InputLabel>
              <Select
                value={selectedModelType}
                label="Model Type"
                onChange={(e) =>
                  setSelectedModelType(e.target.value as ModelType)
                }
                disabled={status === "in-progress"}
              >
                <MenuItem value="RESNET">ResNet</MenuItem>
                <MenuItem value="SIAMESE">Siamese Network</MenuItem>
              </Select>
            </FormControl>
          </div>

          {/* Training Button */}
          <div className="trainingButtonContainer">
            {status === "idle" && (
              <>
                <Button
                  variant="contained"
                  color="primary"
                  className="upload-button"
                  onClick={handleTrainModel}
                  disabled={!selectedPart}
                  size="large"
                >
                  Train {selectedModelType} Model
                </Button>
              </>
            )}

            {status === "in-progress" && (
              <Button
                variant="contained"
                color="primary"
                className="upload-button"
                disabled
                size="large"
              >
                Training {selectedModelType} Model...
              </Button>
            )}

            {status === "completed" && (
              <Button
                variant="contained"
                color="success"
                className="upload-button"
                onClick={() => resetTraining()}
                size="large"
              >
                Start New Training
              </Button>
            )}

            {status === "error" && (
              <Button
                variant="contained"
                color="error"
                className="upload-button"
                onClick={() => {
                  resetTraining();
                  setSelectedModelType("RESNET");
                }}
                size="large"
              >
                Try Again
              </Button>
            )}
          </div>
        </div>
      </div>

      {/* Selection Modal */}
      <Modal
        open={showSelectionModal}
        onClose={() => setShowSelectionModal(false)}
      >
        <div className="modalContent">
          <h3 className="modalTitle">Create new part</h3>

          <div className="formGroup">
            <label>Part Name</label>
            <TextField
              value={newPartName}
              onChange={(e: ChangeEvent<HTMLInputElement>) =>
                setNewPartName(e.target.value)
              }
              fullWidth
            />
          </div>

          <div className="formGroup">
            <label>Active</label>
            <Checkbox
              checked={isActive}
              onChange={(e: ChangeEvent<HTMLInputElement>) =>
                setIsActive(e.target.checked)
              }
            />
          </div>

          <div className="modalButtons">
            <Tooltip title="Cancel and close">
              <Button onClick={() => setShowSelectionModal(false)}>
                Cancel
              </Button>
            </Tooltip>
            <Tooltip title="Create the new part">
              <Button
                variant="contained"
                onClick={handleCreatePart}
                disabled={!newPartName}
              >
                Create Part
              </Button>
            </Tooltip>
          </div>
        </div>
      </Modal>

      {/* Notification Snackbar */}
      <Snackbar
        open={showNotification}
        autoHideDuration={6000}
        onClose={() => setShowNotification(false)}
        anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
      >
        <Alert
          onClose={() => setShowNotification(false)}
          severity={status === "error" ? "error" : "success"}
          sx={{ width: "100%" }}
        >
          {notificationMessage}
        </Alert>
      </Snackbar>
    </div>
  );
}
