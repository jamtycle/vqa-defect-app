import { executeGQL, GQLEdge } from "../apis/Graphql";
import React, { useEffect, useState, ChangeEvent } from "react";
import "./PartTrainingScreen.css";

// Using Material-UI components as React Native Paper alternatives
import { Button, Checkbox, TextField, Modal } from "@mui/material";

interface Part {
  nodeId: string;
  part_name: string;
  active: boolean;
}

export default function PartTrainingScreen() {
  const [showSelectionModal, setShowSelectionModal] = useState(false);

  const [partList, setPartList] = useState<GQLEdge<Part>[]>([]);
  const [selectedPart, setSelectedPart] = useState<Part>();
  const [newPartName, setNewPartName] = useState("");
  const [isActive, setIsActive] = useState(true);

  function handleCreatePart() {
    // Implementation would go here
    setShowSelectionModal(false);
  }

  const handleProcessSelect = (part: Part) => {
    setSelectedPart(part);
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
                <span className="processName">{part.node.part_name}</span>
              </button>
            </div>
          ))}
        </div>

        <Button
          variant="contained"
          onClick={() => setShowSelectionModal(true)}
          className="addButton"
        >
          Create new part
        </Button>
      </div>

      {/* Right Panel - Selected Part Details */}
      <div className="rightPanel">
        <h2 className="title">Training Images</h2>

        {selectedPart ? (
          <div className="partDetails">
            <h3>Selected Part: {selectedPart.part_name}</h3>
            {/* Image display would go here */}
          </div>
        ) : (
          <p className="noSelection">Select a part to view training details</p>
        )}

        <Button
          variant="contained"
          onClick={handleAddTrainingImages}
          className="addButton"
        >
          Add training images
        </Button>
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
            <Button onClick={() => setShowSelectionModal(false)}>Cancel</Button>
            <Button
              variant="contained"
              onClick={handleCreatePart}
              disabled={!newPartName}
            >
              Create Part
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
