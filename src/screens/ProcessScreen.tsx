import React, { useState, useEffect, useRef } from "react";
import {
  View,
  Text,
  Modal,
  Image,
  StyleSheet,
  TouchableOpacity,
} from "react-native";
import { Button } from "react-native-paper";
import { Picker } from "@react-native-picker/picker";
import { useRoute } from "@react-navigation/native";
import * as Notifications from "expo-notifications";
import { Audio } from "expo-av";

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
  id: number;
  name: string;
  runningTime: string;
  status: "Running" | "Paused" | "Stopped";
  nonDefective?: number;
  defective?: number;
}

export default function ProcessScreen({ route }: ProcessScreenProps) {
  const [showSelectionModal, setShowSelectionModal] = useState(false);
  const [camera, setCamera] = useState("");
  const [part, setPart] = useState("");
  const [selectedProcess, setSelectedProcess] = useState<Process | null>(null);
  const [activeProcesses, setActiveProcesses] = useState<Process[]>([
    {
      id: 1,
      name: "Part A",
      runningTime: "01:30 minutes",
      status: "Running",
      nonDefective: 180,
      defective: 3,
    },
    {
      id: 2,
      name: "Part B",
      runningTime: "20:45 minutes",
      status: "Running",
      nonDefective: 145,
      defective: 1,
    },
  ]);
  const [lastDefectiveCount, setLastDefectiveCount] = useState<number | null>(
    null
  );
  const soundRef = useRef<Audio.Sound | null>(null);

  useEffect(() => {
    if (route?.params?.isNewProcess) {
      setShowSelectionModal(true);
    }

    if (route?.params?.selectedCamera) setCamera(route.params.selectedCamera);
    if (route?.params?.selectedPart) setPart(route.params.selectedPart);
  }, [route?.params]);

  useEffect(() => {
    Notifications.requestPermissionsAsync();
    return () => {
      if (soundRef.current) {
        soundRef.current.unloadAsync();
      }
    };
  }, []);

  useEffect(() => {
    if (
      selectedProcess &&
      selectedProcess.status === "Running" &&
      typeof selectedProcess.defective === "number"
    ) {
      if (
        lastDefectiveCount !== null &&
        selectedProcess.defective > lastDefectiveCount
      ) {
        notifyDefect();
      }
      setLastDefectiveCount(selectedProcess.defective);
    } else {
      setLastDefectiveCount(null);
    }
  }, [
    selectedProcess?.defective,
    selectedProcess?.status,
    selectedProcess?.id,
  ]);

  const handleStartProcess = () => {
    if (camera && part) {
      const newProcess = {
        id: Date.now(),
        name: part,
        runningTime: "00:00 minutes",
        status: "Running" as const,
        nonDefective: 0,
        defective: 0,
      };
      setActiveProcesses((prev) => [...prev, newProcess]);
      setSelectedProcess(newProcess);
      setShowSelectionModal(false);
    }
  };

  const handleProcessSelect = (process: Process) => {
    setSelectedProcess(process);
  };

  const handleFinishProcess = (processId: number) => {
    setActiveProcesses((prev) => prev.filter((p) => p.id !== processId));
    if (selectedProcess?.id === processId) {
      setSelectedProcess(null);
    }
  };

  const handleStopProgram = (processId: number) => {
    setActiveProcesses((prev) =>
      prev.map((p) =>
        p.id === processId ? { ...p, status: "Stopped" as const } : p
      )
    );
  };

  const notifyDefect = async () => {
    await Notifications.scheduleNotificationAsync({
      content: {
        title: "Defect Detected!",
        body: "A defect was detected during the process.",
        sound: true,
      },
      trigger: null,
    });
    // sound
    try {
      if (soundRef.current) {
        await soundRef.current.replayAsync();
      } else {
        const { sound } = await Audio.Sound.createAsync(
          require("../assets/notification.wav")
        );
        soundRef.current = sound;
        await sound.playAsync();
      }
    } catch (e) {
      console.warn("Failed to play notification sound", e);
    }
  };

  return (
    <View style={styles.container}>
      {/* Left Panel - Active Processes List */}
      <View style={styles.leftPanel}>
        <Text style={styles.title}>Active Processes</Text>
        {activeProcesses.map((process) => (
          <View
            key={process.id}
            style={[
              styles.processItem,
              selectedProcess?.id === process.id && styles.selectedProcess,
            ]}
          >
            <TouchableOpacity
              style={styles.processButton}
              onPress={() => handleProcessSelect(process)}
            >
              <Text style={styles.processName}>{process.name}</Text>
              <Text style={styles.processTime}>
                Running for: {process.runningTime}
              </Text>
            </TouchableOpacity>
          </View>
        ))}
        <Button
          mode="contained"
          onPress={() => setShowSelectionModal(true)}
          style={styles.addButton}
        >
          Add New Process
        </Button>
      </View>

      {/* Right Panel - Selected Process Details */}
      <View style={styles.rightPanel}>
        {selectedProcess ? (
          <>
            <View style={styles.processHeader}>
              <Text style={styles.processTitle}>
                Part: {selectedProcess.name}
              </Text>
              <Text>Non-Defective: {selectedProcess.nonDefective}</Text>
              <Text>Defective: {selectedProcess.defective}</Text>
              <Text>Running for: {selectedProcess.runningTime}</Text>
            </View>

            <View style={styles.imageContainer}>
              <Image
                source={require("../assets/placeholder-image.jpeg")}
                style={styles.processImage}
                resizeMode="contain"
              />
            </View>

            <View style={styles.controlButtons}>
              <Button mode="contained" style={styles.controlButton}>
                {selectedProcess.status === "Running"
                  ? "⏸️ Pause"
                  : "▶️ Resume"}
              </Button>
              <Button
                mode="contained"
                onPress={() => handleStopProgram(selectedProcess.id)}
                style={styles.controlButton}
              >
                Stop Program
              </Button>
              <Button
                mode="contained"
                onPress={() => handleFinishProcess(selectedProcess.id)}
                style={[styles.controlButton, styles.finishButton]}
              >
                Finish Process
              </Button>
            </View>
          </>
        ) : (
          <Text style={styles.noSelection}>
            Select a process to view details
          </Text>
        )}
      </View>

      {/* Selection Modal */}
      <Modal visible={showSelectionModal} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Start New Process</Text>

            <Text>Camera Selector</Text>
            <Picker
              selectedValue={camera}
              onValueChange={setCamera}
              style={styles.picker}
            >
              <Picker.Item label="Select Camera" value="" />
              <Picker.Item label="Camera 1" value="cam1" />
              <Picker.Item label="Camera 2" value="cam2" />
            </Picker>

            <Text>Part Selector</Text>
            <Picker
              selectedValue={part}
              onValueChange={setPart}
              style={styles.picker}
            >
              <Picker.Item label="Select Part" value="" />
              <Picker.Item label="Part A" value="partA" />
              <Picker.Item label="Part B" value="partB" />
            </Picker>

            <View style={styles.modalButtons}>
              <Button onPress={() => setShowSelectionModal(false)}>
                Cancel
              </Button>
              <Button
                mode="contained"
                onPress={handleStartProcess}
                disabled={!camera || !part}
              >
                Start Process
              </Button>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    flexDirection: "row",
    backgroundColor: "#f5f6fa",
    width: "100%",
    height: "100%",
  },
  leftPanel: {
    width: 300,
    borderRightWidth: 1,
    borderRightColor: "#e1e1e1",
    padding: 20,
    backgroundColor: "white",
    height: "100%",
    overflow: "scroll",
  },
  rightPanel: {
    flex: 1,
    padding: 20,
    overflow: "scroll",
    height: "100%",
  },
  title: {
    fontSize: 24,
    fontWeight: "bold",
    marginBottom: 20,
  },
  processItem: {
    backgroundColor: "#f5f5f5",
    marginBottom: 10,
    borderRadius: 8,
    overflow: "hidden",
  },
  selectedProcess: {
    backgroundColor: "#e8e4f3",
    borderColor: "#5F46BD",
    borderWidth: 1,
  },
  processButton: {
    padding: 15,
  },
  processName: {
    fontSize: 18,
    fontWeight: "500",
  },
  processTime: {
    color: "#666",
    marginTop: 4,
  },
  addButton: {
    marginTop: 20,
  },
  processHeader: {
    marginBottom: 20,
  },
  processTitle: {
    fontSize: 24,
    fontWeight: "bold",
    marginBottom: 10,
  },
  imageContainer: {
    flex: 1,
    backgroundColor: "#f0f0f0",
    borderRadius: 8,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 20,
  },
  processImage: {
    width: "100%",
    height: "100%",
  },
  controlButtons: {
    flexDirection: "row",
    justifyContent: "space-between",
    gap: 10,
  },
  controlButton: {
    flex: 1,
  },
  finishButton: {
    backgroundColor: "#4CAF50",
  },
  noSelection: {
    fontSize: 18,
    color: "#666",
    textAlign: "center",
    marginTop: 40,
  },
  modalOverlay: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "rgba(0,0,0,0.5)",
  },
  modalContent: {
    backgroundColor: "white",
    padding: 20,
    borderRadius: 10,
    width: "80%",
    maxWidth: 400,
  },
  modalTitle: {
    fontSize: 18,
    marginBottom: 20,
  },
  picker: {
    marginBottom: 20,
  },
  modalButtons: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
});
