import React, { useState, useEffect } from "react";
import { View, StyleSheet } from "react-native";
import { Text, Card, Button, Title, Divider } from "react-native-paper";
import { useNavigation } from "@react-navigation/native";
import { DrawerNavigationProp } from "@react-navigation/drawer";
import { RootStackParamList } from "../navigation/AppNavigator";
import { Dimensions } from "react-native";

type NavigationProp = DrawerNavigationProp<RootStackParamList>;

const { width } = Dimensions.get("window");

export default function DashboardScreen() {
    const navigation = useNavigation<NavigationProp>();
    const [defectivePartStats, setDefectivePartStats] = useState({
        "Part A": 28,
        "Part B": 14,
    });

    const [lastProcessed, setLastProcessed] = useState({
        "Part A": new Date(),
        "Part B": new Date(),
    });

    return (
        <View style={styles.container}>
            <Title style={styles.pageTitle}>Dashboard</Title>

            {/* Process Control Section */}
            <Card style={styles.section}>
                <Card.Content style={styles.cardContent}>
                    <Title style={styles.sectionTitle}>Process Control</Title>
                    <View style={styles.buttonContainer}>
                        <Button
                            mode="contained"
                            onPress={() =>
                                navigation.navigate("Process", {
                                    isNewProcess: true,
                                })
                            }
                            style={[styles.actionButton, styles.primaryButton]}
                            labelStyle={styles.buttonLabel}
                        >
                            Start New Process
                        </Button>
                        <Button
                            mode="contained"
                            onPress={() => navigation.navigate("Process")}
                            style={[
                                styles.actionButton,
                                styles.secondaryButton,
                            ]}
                            labelStyle={styles.buttonLabel}
                        >
                            Go to Process
                        </Button>
                    </View>
                </Card.Content>
            </Card>

            {/* Statistics Section */}
            <Card style={styles.section}>
                <Card.Content style={styles.cardContent}>
                    <Title style={styles.sectionTitle}>
                        Days Without Defective Parts
                    </Title>
                    <View style={styles.statsContainer}>
                        {Object.entries(defectivePartStats).map(
                            ([part, days]) => (
                                <View key={part} style={styles.statItem}>
                                    <Text style={styles.statLabel}>{part}</Text>
                                    <Text style={styles.statValue}>
                                        {days} days
                                    </Text>
                                </View>
                            ),
                        )}
                    </View>
                </Card.Content>
            </Card>

            {/* Last Processed Section */}
            <Card style={styles.section}>
                <Card.Content style={styles.cardContent}>
                    <Title style={styles.sectionTitle}>
                        Last Images Processed
                    </Title>
                    <View style={styles.statsContainer}>
                        {Object.entries(lastProcessed).map(([part, date]) => (
                            <View key={part} style={styles.statItem}>
                                <Text style={styles.statLabel}>{part}</Text>
                                <Text style={styles.statValue}>
                                    {date.toLocaleDateString()}{" "}
                                    {date.toLocaleTimeString()}
                                </Text>
                            </View>
                        ))}
                    </View>
                </Card.Content>
            </Card>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        padding: 16,
        backgroundColor: "#f5f5f5",
    },
    pageTitle: {
        fontSize: 24,
        fontWeight: "600",
        marginBottom: 16,
        color: "#1a1a1a",
    },
    section: {
        marginBottom: 16,
        elevation: 1,
        borderRadius: 8,
    },
    cardContent: {
        padding: 12,
    },
    sectionTitle: {
        fontSize: 18,
        marginBottom: 12,
        color: "#2d3748",
    },
    buttonContainer: {
        flexDirection: width > 768 ? "row" : "column",
        gap: 12,
    },
    actionButton: {
        flex: width > 768 ? 1 : undefined,
        paddingVertical: 8,
    },
    primaryButton: {
        backgroundColor: "#6366F1",
    },
    secondaryButton: {
        backgroundColor: "#818CF8",
    },
    buttonLabel: {
        fontSize: 14,
        fontWeight: "500",
    },
    statsContainer: {
        gap: 12,
    },
    statItem: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        paddingVertical: 6,
        borderBottomWidth: 1,
        borderBottomColor: "#e2e8f0",
    },
    statLabel: {
        fontSize: 14,
        color: "#4a5568",
    },
    statValue: {
        fontSize: 14,
        fontWeight: "500",
        color: "#2d3748",
    },
});
