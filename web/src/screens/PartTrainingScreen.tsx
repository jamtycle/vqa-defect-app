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
} from "@mui/material";
import { useTrainingStatus } from "../context/TrainingStatusContext";

interface Part {
    nodeId: string;
    part_name: string;
    active: boolean;
}

export default function PartTrainingScreen() {
    const [showSelectionModal, setShowSelectionModal] = useState(false);

    // const [trainingUUID, setTrainingUUID] = useState(null);
    const trainingData = useRef(null); // TODO: Add a training status code
    const [progressData, setProgressData] = useState(null);

    const [partList, setPartList] = useState<GQLEdge<Part>[]>([]);
    const [selectedPart, setSelectedPart] = useState<Part>();
    const [newPartName, setNewPartName] = useState("");
    const [isActive, setIsActive] = useState(true);

    const { setStatus, status, message } = useTrainingStatus();

    function handleCreatePart() {
        // Implementation would go here
        setShowSelectionModal(false);
    }

    const handleProcessSelect = (part: Part) => {
        setSelectedPart(part);
    };

    const triggerLoadingBar = async () => {
        const res = await fetch(
            `http://192.168.2.54:8000/train/status?train_uuid=${trainingData.current.uuid}&model_type=SIAMESE`
        );

        if (res.status === 404) {
            // TODO: Add a notification.
            trainingData.current = null;
            setProgressData(null);
            return;
        }
        const data = await res.json();

        setProgressData(data.data);

        setTimeout(() => {
            triggerLoadingBar();
        }, 2000);
    };

    const handleTrainModel = async () => {
        const res = await fetch(
            "http://192.168.2.54:8000/train/perform?part_id=1&model_type=SIAMESE",
            {
                method: "POST",
            }
        );
        const data = await res.json();

        trainingData.current = data.data;
        triggerLoadingBar();
    };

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
        }).then((x) => setPartList(x.edges));
    }, []);

    function handleAddTrainingImages() {
        // Implementation would go here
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
                                <span className="processName">
                                    {part.node.part_name}
                                </span>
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

            {/* Right Panel - Selected Part Details */}
            <div className="rightPanel">
                {/* Persistent process status bar */}
                <Box
                    className="training-status-bar"
                    sx={{
                        background:
                            status === "in-progress"
                                ? "#ffb300"
                                : status === "completed"
                                ? "#43a047"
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
                            color="inherit"
                            sx={{
                                flex: 1,
                                mr: 2,
                                background: "rgba(255,255,255,0.3)",
                                height: 8,
                                borderRadius: 4,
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

                <h2 className="title">Training Images</h2>

                {selectedPart ? (
                    <div className="partDetails">
                        <h3>Selected Part: {selectedPart.part_name}</h3>
                        {/* Image display would go here */}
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
                            setStatus(
                                "in-progress",
                                "Part training in progress..."
                            );
                            setTimeout(
                                () =>
                                    setStatus(
                                        "completed",
                                        "Part training completed!"
                                    ),
                                3000
                            );
                            handleAddTrainingImages();
                        }}
                        className="addButton"
                    >
                        Add training images
                    </Button>
                </Tooltip>

                {!progressData && (
                    <Button
                        variant="contained"
                        color="primary"
                        className="upload-button"
                        onClick={handleTrainModel}
                    >
                        Train Model
                    </Button>
                )}

                {progressData && (
                    <Button
                        variant="contained"
                        color="primary"
                        className="upload-button"
                    >
                        Model Training...
                    </Button>
                )}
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
                            <Button
                                onClick={() => setShowSelectionModal(false)}
                            >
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
        </div>
    );
}
