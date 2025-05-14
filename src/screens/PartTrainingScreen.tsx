import { executeGQL, GQLEdge } from "apis/Graphql";
import React, { useEffect, useState } from "react";
import {
    View,
    Text,
    Image,
    TouchableOpacity,
    StyleSheet,
    Modal,
    TextInput,
} from "react-native";
import { Button, Checkbox } from "react-native-paper";

interface Part {
    nodeId: string;
    part_name: string;
    active: boolean;
}

export default function PartTrainingScreen() {
    const [showSelectionModal, setShowSelectionModal] = useState(false);

    const [partList, setPartList] = useState<GQLEdge<Part>[]>([]);
    const [selectedPart, setSelectedPart] = useState<Part>();

    function handleCreatePart() {}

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

    function handleAddTrainingImages() {}

    return (
        <View style={styles.container}>
            {/* Left Panel - Active Processes List */}
            <View style={styles.leftPanel}>
                <Text style={styles.title}>Parts</Text>

                {partList.map((part, i) => (
                    <View
                        key={i}
                        style={[
                            styles.processItem,
                            selectedPart?.nodeId === part.node.nodeId &&
                                styles.selectedProcess,
                        ]}
                    >
                        <TouchableOpacity
                            style={styles.processButton}
                            onPress={() => handleProcessSelect(part.node)}
                        >
                            <Text style={styles.processName}>
                                {part.node.part_name}
                            </Text>
                        </TouchableOpacity>
                    </View>
                ))}

                <Button
                    mode="contained"
                    onPress={() => setShowSelectionModal(true)}
                    style={styles.addButton}
                >
                    Create new part
                </Button>
            </View>

            {/* Right Panel - Selected Process Details */}
            <View style={styles.rightPanel}>
                <Text style={styles.title}>Training Images</Text>
                {/* {selectedProcess ? (
                    <>
                        <View style={styles.processHeader}>
                            <Text style={styles.processTitle}>
                                Part: {selectedProcess.name}
                            </Text>
                            <Text>
                                Non-Defective:{" "}
                                {
                                    imagesProcessed.filter((x) => x.data === 1)
                                        .length
                                }
                            </Text>
                            <Text>
                                Defective:{" "}
                                {
                                    imagesProcessed.filter((x) => x.data === 0)
                                        .length
                                }
                            </Text>
                            <Text>
                                Running for:{" "}
                                <ShowTimer
                                    start_date={selectedProcess.start_date}
                                />
                            </Text>
                        </View>

                        <View style={styles.imageContainer}>
                            <Image
                                source={{
                                    uri: `data:image/png;base64,${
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
                                Stop Program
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
                )} */}
                <Button
                    mode="contained"
                    onPress={() => handleAddTrainingImages()}
                    style={styles.addButton}
                >
                    Add training images
                </Button>
            </View>

            {/* Selection Modal */}
            <Modal
                visible={showSelectionModal}
                transparent
                animationType="slide"
            >
                <View style={styles.modalOverlay}>
                    <View style={styles.modalContent}>
                        <Text style={styles.modalTitle}>Create new part</Text>

                        <Text>Part Name</Text>
                        <TextInput />

                        <Text>Active</Text>
                        <Checkbox status="checked" />

                        <View style={styles.modalButtons}>
                            <Button
                                onPress={() => setShowSelectionModal(false)}
                            >
                                Cancel
                            </Button>
                            <Button mode="contained" onPress={handleCreatePart}>
                                Create Part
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
        height: "auto",
        flexDirection: "row",
        backgroundColor: "#f5f6fa",
    },
    leftPanel: {
        width: 300,
        borderRightWidth: 1,
        borderRightColor: "#e1e1e1",
        padding: 20,
        backgroundColor: "white",
    },
    rightPanel: {
        flex: 1,
        padding: 20,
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
