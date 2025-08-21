import React, { useState, useEffect, useRef } from "react";
import { useLocation } from "react-router-dom";
import "./ProcessScreen.css";

// Material UI components
import { Button, CircularProgress, Modal, Tooltip } from "@mui/material";
import { FormControl, InputLabel, Select, MenuItem } from "@mui/material";

// Imports
import { executeGQL, GQLEdge, GraphQLValue } from "../apis/Graphql";
import moment from "moment";

interface ProcessScreenProps {
  route?: {
    params?: {
      isNewProcess?: boolean;
      selectedCamera?: string;
      selectedPart?: string;
    };
  };
}

interface Process {
  nodeId: string;
  start_date: Date;
  name: string;
  images_processed: number;
  status: "Running" | "Paused" | "Stopped";
  part_id: string;
  camera_id: string;
}

interface ProcessImage {
  message: string;
  file: string;
  data: any;
  image: string;
}

export default function ProcessScreen({ route }: ProcessScreenProps) {
  const location = useLocation();
  const params = location.state as {
    isNewProcess?: boolean;
    selectedCamera?: string;
    selectedPart?: string;
  } | null;

  const ws = useRef<WebSocket>();
  const [showSelectionModal, setShowSelectionModal] = useState(false);

  const [cameraList, setCameraList] = useState<GQLEdge[]>([]);
  const [camera, setCamera] = useState("");

  const [partList, setPartList] = useState<GQLEdge[]>([]);
  const [part, setPart] = useState("");

  const [selectedProcess, setSelectedProcess] = useState<Process | null>(null);
  const [activeProcesses, setActiveProcesses] = useState<GQLEdge<Process>[]>(
    []
  );
  const [imagesProcessed, setImagesProcessed] = useState<ProcessImage[]>([]);
  const [lastDefectiveCount, setLastDefectiveCount] = useState<number | null>(
    null
  );

  const soundRef = useRef<HTMLAudioElement | null>(null);

  const wsInit = () => {
    ws.current = new WebSocket("http://localhost:8000/live");

    ws.current.onopen = () => {
      if (!selectedProcess) return;
      ws.current?.send(JSON.stringify(selectedProcess));
    };

    ws.current.onmessage = (e) => {
      const info = JSON.parse(e.data);
      setImagesProcessed((prev) => [...prev, info]);
    };
  };

  useEffect(() => {
    if (params?.isNewProcess) {
      setShowSelectionModal(true);
    }

    if (params?.selectedCamera) setCamera(params.selectedCamera);
    if (params?.selectedPart) setPart(params.selectedPart);
  }, [params]);

  useEffect(() => {
    if ("Notification" in window) {
      Notification.requestPermission();
    }

    // for notifications??
    soundRef.current = new Audio("/notification.wav");

    wsInit();

    executeGQL<"camerasCollection">({
      query: `query {
                        camerasCollection {
                            edges {
                            node {
                                nodeId
                                camera_name
                                camera_serial
                                active
                            }
                            cursor
                            }
                        }
                    }`,
    }).then((x) => setCameraList(x.edges));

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

    executeGQL<"processesCollection">({
      query: `query {
                        processesCollection {
                            edges {
                            node {
                                nodeId
                                start_date
                                name
                                images_processed
                                part_id
                                camera_id
                                status
                            }
                            cursor
                            }
                        }
                    }`,
    }).then((x) => {
      // Add a mock active process for demonstration
      const mockProcess = {
        node: {
          nodeId: "demo-process-1",
          start_date: new Date(Date.now() - 67333000), // Started ~18.7 hours ago
          name: "Process 2",
          images_processed: 0,
          part_id: "demo-part",
          camera_id: "demo-camera",
          status: "Running" as const,
        },
      };

      setActiveProcesses([mockProcess, ...x.edges]);
    });

    return () => {
      if (soundRef.current) {
        soundRef.current.pause();
        soundRef.current = null;
      }

      if (ws.current) {
        ws.current.close();
      }
    };
  }, []);

  useEffect(() => {
    if (!selectedProcess) return;
    if (!ws || !ws.current?.OPEN) return;

    ws.current?.send(JSON.stringify(selectedProcess));
  }, [selectedProcess]);

  const handleStartProcess = () => {
    if (!camera || !part) return;

    const query = `mutation {
                insertIntoprocessesCollection(objects: [
                    {
                        start_date: "${new Date(Date.now()).toISOString()}",
                        name: "${Date.now()}",
                        part_id: "${part}",
                        camera_id: "${camera}",
                        has_process_finished: false,
                        status: "Running"
                    }
                ]) { affectedCount }
            }`;

    executeGQL<"insertIntoprocessesCollection">({ query }).then((x) => {
      if (!x.records || x.records.length <= 0) return;
      const info = x.records?.at(0);
      if (!info) return;
      setActiveProcesses((prev) => [...prev, info]);
    });

    setShowSelectionModal(false);
  };

  const handleProcessSelect = (process: Process) => {
    setSelectedProcess(process);
  };

  const handleFinishProcess = (processId: string) => {
    setActiveProcesses((prev) =>
      prev?.filter((p) => p.node.nodeId !== processId)
    );
    if (selectedProcess?.nodeId === processId) {
      setSelectedProcess(null);
    }
  };

  const handleStopProgram = (processId: string) => {
    setActiveProcesses((prev) =>
      prev?.map((p) =>
        p.node.nodeId === processId
          ? { ...p, node: { ...p.node, status: "Stopped" as const } }
          : p
      )
    );
    if (selectedProcess?.nodeId === processId) {
      setSelectedProcess({ ...selectedProcess, status: "Stopped" });
    }
  };

  const handlePauseProcess = (processId: string) => {
    setActiveProcesses((prev) =>
      prev?.map((p) =>
        p.node.nodeId === processId
          ? { ...p, node: { ...p.node, status: "Paused" as const } }
          : p
      )
    );
    if (selectedProcess?.nodeId === processId) {
      setSelectedProcess({ ...selectedProcess, status: "Paused" });
    }
  };

  const handleResumeProcess = (processId: string) => {
    setActiveProcesses((prev) =>
      prev?.map((p) =>
        p.node.nodeId === processId
          ? { ...p, node: { ...p.node, status: "Running" as const } }
          : p
      )
    );
    if (selectedProcess?.nodeId === processId) {
      setSelectedProcess({ ...selectedProcess, status: "Running" });
    }
  };

  const notifyDefect = async () => {
    // Web notification
    if ("Notification" in window && Notification.permission === "granted") {
      new Notification("Defect Detected!", {
        body: "A defect was detected during the process.",
        icon: "/logo192.png",
      });
    }

    // Play sound??
    try {
      if (soundRef.current) {
        soundRef.current.currentTime = 0;
        soundRef.current.play();
      }
    } catch (e) {
      console.warn("Failed to play notification sound", e);
    }
  };

  const ShowTimer = ({ start_date }: { start_date: Date }) => {
    const [elapsed, setElapsed] = useState(`0h 0m 0s`);

    useEffect(() => {
      const interval = setInterval(() => {
        const duration = moment.duration(moment().diff(moment(start_date)));
        const formatted = `${duration.hours()}h ${duration.minutes()}m ${duration.seconds()}s`;
        setElapsed(formatted);
      }, 1000);

      return () => clearInterval(interval);
    }, [start_date]);

    return <span>{elapsed}</span>;
  };

  return (
    <div className="process-container">
      {/* Left Panel - Active Processes List */}
      <div className="process-leftPanel">
        <h2 className="process-title">Active Processes</h2>
        <div className="process-list">
          {activeProcesses.map((process, i) => (
            <div
              key={i}
              className={`process-item ${
                selectedProcess?.nodeId === process.node.nodeId
                  ? "process-selectedProcess"
                  : ""
              }`}
            >
              <button
                className="process-button"
                onClick={() => handleProcessSelect(process.node)}
              >
                <div className="process-name">{process.node.name}</div>
                <div className="process-time">
                  Running for:{" "}
                  <ShowTimer start_date={process.node.start_date} />
                </div>
              </button>
            </div>
          ))}
        </div>
        <Tooltip title="Add a new process">
          <Button
            variant="contained"
            onClick={() => setShowSelectionModal(true)}
            className="process-addButton"
          >
            Add New Process
          </Button>
        </Tooltip>
      </div>

      {/* Right Panel - Selected Process Details */}
      <div className="process-rightPanel">
        {selectedProcess ? (
          <>
            <div className="process-header">
              <h2 className="process-processTitle">
                Part: {selectedProcess.name}
              </h2>
              <p>
                Non-Defective:{" "}
                {imagesProcessed.filter((x) => x.data === 1).length}
              </p>
              <p>
                Defective: {imagesProcessed.filter((x) => x.data === 0).length}
              </p>
              <p>
                Running for:{" "}
                <ShowTimer start_date={selectedProcess.start_date} />
              </p>
            </div>

            <div className="process-imageContainer">
              {imagesProcessed.length > 0 ? (
                <img
                  src={`data:image/png;base64,${imagesProcessed.at(-1)?.image}`}
                  className="process-image"
                  alt="Process result"
                />
              ) : (
                <div className="process-noImage">No images processed yet</div>
              )}
            </div>

            <div className="process-controlButtons">
              <Tooltip
                title={
                  (selectedProcess.status || "Running") === "Running"
                    ? "Pause this process"
                    : "Resume this process"
                }
              >
                <Button
                  variant="contained"
                  className="process-controlButton"
                  onClick={() =>
                    (selectedProcess.status || "Running") === "Running"
                      ? handlePauseProcess(selectedProcess.nodeId)
                      : handleResumeProcess(selectedProcess.nodeId)
                  }
                  disabled={selectedProcess.status === "Stopped"}
                >
                  {(selectedProcess.status || "Running") === "Running"
                    ? "⏸️ Pause"
                    : "▶️ Resume"}
                </Button>
              </Tooltip>
              <Tooltip title="Stop this program">
                <Button
                  variant="contained"
                  onClick={() => handleStopProgram(selectedProcess.nodeId)}
                  className="process-controlButton"
                >
                  Stop Program
                </Button>
              </Tooltip>
              <Tooltip title="Finish this process">
                <Button
                  variant="contained"
                  onClick={() => handleFinishProcess(selectedProcess.nodeId)}
                  className="process-finishButton process-controlButton"
                >
                  Finish Process
                </Button>
              </Tooltip>
            </div>
          </>
        ) : (
          <p className="process-noSelection">
            Select a process to view details
          </p>
        )}
      </div>

      {/* Selection Modal */}
      <Modal
        open={showSelectionModal}
        onClose={() => setShowSelectionModal(false)}
      >
        <div className="process-modalContent">
          <h3 className="process-modalTitle">Start New Process</h3>

          <div className="form-group">
            <FormControl fullWidth margin="normal">
              <InputLabel>Camera Selector</InputLabel>
              <Select
                value={camera}
                onChange={(e) => setCamera(e.target.value)}
                label="Camera Selector"
              >
                <MenuItem value="" disabled>
                  Select Camera
                </MenuItem>
                {cameraList.map((x, i) => (
                  <MenuItem key={i} value={x.node.camera_serial}>
                    {x.node.camera_name}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </div>

          <div className="form-group">
            <FormControl fullWidth margin="normal">
              <InputLabel>Part Selector</InputLabel>
              <Select
                value={part}
                onChange={(e) => setPart(e.target.value)}
                label="Part Selector"
              >
                <MenuItem value="" disabled>
                  Select Part
                </MenuItem>
                {partList.map((x, i) => (
                  <MenuItem key={i} value={x.node.nodeId}>
                    {x.node.part_name}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </div>

          <div className="process-modalButtons">
            <Tooltip title="Cancel and close">
              <Button onClick={() => setShowSelectionModal(false)}>
                Cancel
              </Button>
            </Tooltip>
            <Tooltip title="Start the selected process">
              <Button
                variant="contained"
                onClick={handleStartProcess}
                disabled={!camera || !part}
              >
                Start Process
              </Button>
            </Tooltip>
          </div>
        </div>
      </Modal>
    </div>
  );
}
