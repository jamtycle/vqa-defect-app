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
import { executeGQL, GQLEdge, GraphQLValue } from "../apis/Graphql";
import { Duration } from "moment";
import moment from "moment/moment";
import * as DocumentPicker from "expo-document-picker";
import { ActivityIndicator } from "react-native";
import { manualScan } from "apis/Process";
import { url } from "apis/lib";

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
    // let ws: WebSocket;
    const ws = useRef<WebSocket>();
    const [showSelectionModal, setShowSelectionModal] = useState(false);

    const [cameraList, setCameraList] = useState<GQLEdge[]>([]);
    const [camera, setCamera] = useState("");

    const [partList, setPartList] = useState<GQLEdge[]>([]);
    const [part, setPart] = useState("");

    const [manualScanImageName, setManualScanImageName] = useState<string>();
    const [manualScanLoading, setManualScanLoading] = useState<boolean>();

    const [selectedProcess, setSelectedProcess] = useState<Process | null>(
        null,
    );
    const [activeProcesses, setActiveProcesses] = useState<GQLEdge<Process>[]>(
        [],
    );
    const [imagesProcessed, setImagesProcessed] = useState<ProcessImage[]>([]);
    const [lastDefectiveCount, setLastDefectiveCount] = useState<number | null>(
        null,
    );

    const soundRef = useRef<Audio.Sound | null>(null);

    const wsInit = () => {
        ws.current = new WebSocket("http://localhost:8000/live");

        ws.current.onopen = () => {
            console.log("websocket opened success!");
            if (!selectedProcess) return;
            ws.current?.send(JSON.stringify(selectedProcess));
        };

        ws.current.onmessage = (e) => {
            const info = JSON.parse(e.data);
            setImagesProcessed((prev) => [...prev, info]);
        };
    };

    useEffect(() => {
        if (route?.params?.isNewProcess) {
            setShowSelectionModal(true);
        }

        if (route?.params?.selectedCamera)
            setCamera(route.params.selectedCamera);
        if (route?.params?.selectedPart) setPart(route.params.selectedPart);
    }, [route?.params]);

    useEffect(() => {
        Notifications.requestPermissionsAsync();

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
                            }
                            cursor
                            }
                        }
                    }`,
        }).then((x) => setActiveProcesses(x.edges));

        return () => {
            if (soundRef.current) {
                soundRef.current.unloadAsync();
            }
        };
    }, []);

    // Rework this to use websockets.
    useEffect(() => {
        if (!selectedProcess) return;
        console.log(ws.current);
        if (!ws || !ws.current?.OPEN) return;

        ws.current?.send(JSON.stringify(selectedProcess));
        // if (selectedProcess && selectedProcess.status === "Running") {
        //     notifyDefect();
        // } else {
        //     setLastDefectiveCount(null);
        // }
    }, [selectedProcess]);

    useEffect(() => {
        console.log(camera, part);
    }, [camera, part]);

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
                    }
                ]) { affectedCount }
            }`;

        executeGQL<"insertIntoprocessesCollection">({ query }).then((x) => {
            if (!x.records || x.records.length <= 0) return;
            const info = x.records?.at(0);
            console.error(info);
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
            prev?.filter((p) => p.node.nodeId !== processId),
        );
        if (selectedProcess?.nodeId === processId) {
            setSelectedProcess(null);
        }
    };

    const handleStopProgram = (processId: string) => {
        setActiveProcesses((prev) =>
            prev?.map((p) =>
                p.node.nodeId === processId
                    ? { ...p, status: "Stopped" as const }
                    : p,
            ),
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
                    require("../assets/notification.wav"),
                );
                soundRef.current = sound;
                await sound.playAsync();
            }
        } catch (e) {
            console.warn("Failed to play notification sound", e);
        }
    };

    const ShowTimer = ({ start_date }: { start_date: Date }) => {
        const [elapsed, setElapsed] = useState(`0h 0m 0s`);

        useEffect(() => {
            const interval = setInterval(() => {
                const duration = moment.duration(
                    moment().diff(moment(start_date)),
                );
                const formatted = `${duration.hours()}h ${duration.minutes()}m ${duration.seconds()}s`;
                setElapsed(formatted);
            }, 1000);

            return () => clearInterval(interval);
        }, [start_date]);

        return elapsed;
    };

    async function handleManualScan() {
        if (!selectedProcess) return;

        try {
            const result = await DocumentPicker.getDocumentAsync({
                type: ["image/png", "image/jpeg", "image/jpg"],
                multiple: false,
            });

            if (result.canceled || !result.output || result.output.length === 0)
                return;

            const file = result.output.item(0);
            if (!file) return;

            setManualScanLoading(true);

            const form = new FormData();
            form.append("file", file);
            form.append("part_id", selectedProcess.part_id);
            manualScan(selectedProcess.nodeId, form)
                .then((x) => {
                    console.log(x);
                    setImagesProcessed((prev) => [
                        ...prev,
                        {
                            file: file.name,
                            image: "",
                            data: x.data[0][0],
                            message: "manual-scan",
                        } as ProcessImage,
                    ]);
                    setManualScanLoading(false);
                })
                .catch((ex) => {
                    console.error(ex);
                    setManualScanLoading(false);
                });
        } catch (ex) {
            console.error(ex);
            setManualScanLoading(false);
        }
    }

    return (
        <View style={styles.container}>
            {/* Left Panel - Active Processes List */}
            <View style={styles.leftPanel}>
                <Text style={styles.title}>Active Processes</Text>
                {activeProcesses.map((process, i) => (
                    <View
                        key={i}
                        style={[
                            styles.processItem,
                            selectedProcess?.nodeId === process.node.nodeId &&
                                styles.selectedProcess,
                        ]}
                    >
                        <TouchableOpacity
                            style={styles.processButton}
                            onPress={() => handleProcessSelect(process.node)}
                        >
                            <Text style={styles.processName}>
                                {process.node.name}
                            </Text>
                            <Text style={styles.processTime}>
                                Running for:{" "}
                                <ShowTimer
                                    start_date={process.node.start_date}
                                />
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
                        <View
                            style={{
                                flexDirection: "row",
                                justifyContent: "space-between",
                            }}
                        >
                            <View style={styles.processHeader}>
                                <Text style={styles.processTitle}>
                                    Part: {selectedProcess.name}
                                </Text>
                                <Text>
                                    Non-Defective:{" "}
                                    {
                                        imagesProcessed.filter(
                                            (x) => x.data === 1,
                                        ).length
                                    }
                                </Text>
                                <Text>
                                    Defective:{" "}
                                    {
                                        imagesProcessed.filter(
                                            (x) => x.data === 0,
                                        ).length
                                    }
                                </Text>
                                <Text>
                                    Running for:{" "}
                                    <ShowTimer
                                        start_date={selectedProcess.start_date}
                                    />
                                </Text>
                            </View>
                            <View style={styles.processHeader}>
                                {manualScanLoading && (
                                    <ActivityIndicator size={"large"} />
                                )}
                                {!manualScanLoading && (
                                    <Button
                                        mode="contained"
                                        style={{
                                            width: "auto",
                                        }}
                                        onPress={() => handleManualScan()}
                                    >
                                        Manual Scan
                                    </Button>
                                )}
                            </View>
                        </View>

                        <View style={styles.imageContainer}>
                            <Image
                                source={{
                                    uri:
                                        imagesProcessed.at(-1)?.message ==
                                        "manual-scan"
                                            ? `${url}:8001/media/${
                                                  selectedProcess.nodeId
                                              }/${
                                                  imagesProcessed.at(-1)?.file
                                              }?size=original`
                                            : `data:image/png;base64,${
                                                  imagesProcessed.at(-1)?.image
                                              }`,
                                }}
                                style={styles.processImage}
                                resizeMode="contain"
                            />
                        </View>

                        <View style={styles.controlButtons}>
                            <Button
                                mode="contained"
                                style={styles.controlButton}
                            >
                                {selectedProcess.status === "Running"
                                    ? "⏸️ Pause"
                                    : "▶️ Resume"}
                            </Button>
                            <Button
                                mode="contained"
                                onPress={() =>
                                    handleStopProgram(selectedProcess.nodeId)
                                }
                                style={styles.controlButton}
                            >
                                Stop Process
                            </Button>
                            <Button
                                mode="contained"
                                onPress={() =>
                                    handleFinishProcess(selectedProcess.nodeId)
                                }
                                style={[
                                    styles.controlButton,
                                    styles.finishButton,
                                ]}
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
            <Modal
                visible={showSelectionModal}
                transparent
                animationType="slide"
            >
                <View style={styles.modalOverlay}>
                    <View style={styles.modalContent}>
                        <Text style={styles.modalTitle}>Start New Process</Text>

                        <Text>Camera Selector</Text>
                        <Picker
                            selectedValue={camera}
                            onValueChange={setCamera}
                            style={styles.picker}
                        >
                            <Picker.Item
                                label="Select Camera"
                                enabled={false}
                                value=""
                            />
                            {cameraList.map((x, i) => (
                                <Picker.Item
                                    key={i}
                                    label={x.node.camera_name}
                                    value={x.node.camera_serial}
                                />
                            ))}
                        </Picker>

                        <Text>Part Selector</Text>
                        <Picker
                            selectedValue={part}
                            onValueChange={setPart}
                            style={styles.picker}
                        >
                            <Picker.Item
                                label="Select Part"
                                enabled={false}
                                value=""
                            />
                            {partList.map((x, i) => (
                                <Picker.Item
                                    key={i}
                                    label={x.node.part_name}
                                    value={x.node.nodeId}
                                />
                            ))}
                        </Picker>

                        <View style={styles.modalButtons}>
                            <Button
                                onPress={() => setShowSelectionModal(false)}
                            >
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
