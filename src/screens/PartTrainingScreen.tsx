import { executeGQL, GQLEdge } from "../apis/Graphql";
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
import * as DocumentPicker from "expo-document-picker";
import { lastDayOfMonth } from "date-fns";
import { startTraining, uploadTrainingImages } from "apis/Training";
import { ActivityIndicator } from "react-native";

interface Part {
    nodeId: string;
    id: string;
    part_name: string;
    active: boolean;
    "no-defective": number;
    defective: number;
}

export default function PartTrainingScreen() {
    const [showSelectionModal, setShowSelectionModal] = useState(false);

    const [partList, setPartList] = useState<GQLEdge<Part>[]>([]);
    const [selectedPart, setSelectedPart] = useState<Part>();

    const [uploadLoading, setUploadLoading] = useState<boolean>();
    const [trainingLoading, setTrainingLoading] = useState<boolean>();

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
                                    id
                                    part_name
                                    active
                                }
                            cursor
                            }
                        }
                    }`,
        }).then((x) => setPartList(x.edges));
    }, []);

    useEffect(() => {
        if (!selectedPart?.id) return;

        executeGQL<"brb_get_training_counts">({
            query: `query { brb_get_training_counts(_part_id: ${selectedPart?.id}) }`,
        }).then((x) => {
            console.log(x);
            const data = JSON.parse(x as unknown as string);
            setSelectedPart(
                (prev) =>
                    ({
                        ...prev,
                        "no-defective": data["no-defective"],
                        defective: data["defective"],
                    } as Part),
            );
        });
    }, [selectedPart?.id]);

    const handleAddTrainingImages = async (_label: string) => {
        if (!selectedPart) return;

        try {
            setUploadLoading(true);
            const result = await DocumentPicker.getDocumentAsync({
                type: ["image/png", "image/jpeg", "image/jpg"],
                multiple: true,
            });

            if (result.canceled || !result.output || result.output.length === 0)
                return;

            const files = Array.from(result.output);
            for (let i = 0; i < result.output.length; i += 10) {
                const batch = files.slice(i, i + 10);
                const form = new FormData();
                for (const f of batch) {
                    form.append("images", f);
                }
                form.append("part_id", selectedPart.id);
                form.append("label", _label);
                console.log(form, batch.length, batch);
                const res = await uploadTrainingImages(form);
            }

            setUploadLoading(false);
            executeGQL<"brb_get_training_counts">({
                query: `query { brb_get_training_counts(_part_id: ${selectedPart?.id}) }`,
            }).then((x) => {
                console.log(x);
                const data = JSON.parse(x as unknown as string);
                setSelectedPart(
                    (prev) =>
                        ({
                            ...prev,
                            "no-defective": data["no-defective"],
                            defective: data["defective"],
                        } as Part),
                );
            });
        } catch (ex) {
            setUploadLoading(false);
            console.error(ex);
        }
    };

    async function handleStartTraining() {
        if (!selectedPart) return;

        const go = confirm(
            "This process can take some time to finish, are you sure to start?",
        );
        if (!go) return;

        setTrainingLoading(true);
        const info = await startTraining(selectedPart?.id);
        console.log(info);
        setTrainingLoading(false);
    }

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
            {selectedPart && (
                <View style={styles.rightPanel}>
                    <Text style={styles.title}>Training Images</Text>
                    <View style={{ flexDirection: "column", gap: 5 }}>
                        <Text
                            style={{
                                fontSize: 18,
                                color: "#666",
                                textAlign: "center",
                            }}
                        >
                            Non Defective Images: {selectedPart["no-defective"]}
                        </Text>
                        <Text
                            style={{
                                fontSize: 18,
                                color: "#666",
                                textAlign: "center",
                            }}
                        >
                            Defective Images: {selectedPart.defective}
                        </Text>
                    </View>

                    <View
                        style={{
                            flexDirection: "row",
                            justifyContent: "center",
                            gap: 10,
                        }}
                    >
                        {uploadLoading && <ActivityIndicator size="large" />}
                        {!uploadLoading && (
                            <>
                                <Button
                                    mode="contained"
                                    onPress={() =>
                                        handleAddTrainingImages("no-defective")
                                    }
                                    style={styles.addButton}
                                >
                                    Add non-defective images
                                </Button>
                                <Button
                                    mode="contained"
                                    onPress={() =>
                                        handleAddTrainingImages("defective")
                                    }
                                    style={styles.addButton}
                                >
                                    Add defective images
                                </Button>
                            </>
                        )}
                    </View>

                    {trainingLoading && <ActivityIndicator size="large" />}
                    {!trainingLoading && (
                        <Button
                            mode="contained"
                            onPress={() => handleStartTraining()}
                            style={styles.addButton}
                        >
                            Start Training
                        </Button>
                    )}
                </View>
            )}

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
