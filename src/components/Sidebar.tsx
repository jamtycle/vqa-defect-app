import React from "react";
import { View, StyleSheet, ScrollView } from "react-native";
import { DrawerContentScrollView } from "@react-navigation/drawer";
import { Text, Divider, List, Button } from "react-native-paper";
import { Role } from "../context/AuthContext";

interface SidebarProps {
    userRole: Role;
    logout: () => void;
    navigation: any;
    isLargeScreen: boolean;
}

const Sidebar: React.FC<SidebarProps> = ({ userRole, logout, navigation }) => {
    return (
        <DrawerContentScrollView
            style={styles.container}
            contentContainerStyle={styles.contentContainer}
        >
            <View style={styles.header}>
                <Text variant="titleLarge" style={styles.title}>
                    AI Deals
                </Text>
                <Text variant="bodyMedium" style={styles.subtitle}>
                    Surface Defect Detection
                </Text>
            </View>

            <Divider style={styles.divider} />

            <ScrollView style={styles.menuContainer}>
                {/* Main */}
                <List.Section>
                    <List.Subheader style={styles.sectionHeader}>
                        Main
                    </List.Subheader>
                    <List.Item
                        title="Dashboard"
                        titleStyle={styles.menuItemTitle}
                        left={(props) => (
                            <List.Icon {...props} icon="view-dashboard" />
                        )}
                        onPress={() => navigation.navigate("Dashboard")}
                        style={styles.menuItem}
                    />
                </List.Section>

                {/* Analysis */}
                <List.Section>
                    <List.Subheader style={styles.sectionHeader}>
                        Analysis
                    </List.Subheader>
                    <List.Item
                        title="Start New Process"
                        titleStyle={styles.menuItemTitle}
                        left={(props) => (
                            <List.Icon {...props} icon="play-circle" />
                        )}
                        onPress={() => navigation.navigate("Process")}
                        style={styles.menuItem}
                    />
                    <List.Item
                        title="Process History"
                        titleStyle={styles.menuItemTitle}
                        left={(props) => (
                            <List.Icon {...props} icon="history" />
                        )}
                        onPress={() => navigation.navigate("History")}
                        style={styles.menuItem}
                    />
                    <List.Item
                        title="Parts"
                        titleStyle={styles.menuItemTitle}
                        left={(props) => (
                            <List.Icon {...props} icon="puzzle-piece" />
                        )}
                        onPress={() => navigation.navigate("Parts")}
                        style={styles.menuItem}
                    />
                </List.Section>

                {/* Reports */}
                {["supervisor", "admin"].includes(userRole) && (
                    <List.Section>
                        <List.Subheader style={styles.sectionHeader}>
                            Reports
                        </List.Subheader>
                        <List.Item
                            title="Daily Report"
                            titleStyle={styles.menuItemTitle}
                            left={(props) => (
                                <List.Icon {...props} icon="file-document" />
                            )}
                            onPress={() => navigation.navigate("Reports")}
                            style={styles.menuItem}
                        />
                    </List.Section>
                )}

                {/* Configuration */}
                {userRole === "admin" && (
                    <List.Section>
                        <List.Subheader style={styles.sectionHeader}>
                            Configuration
                        </List.Subheader>
                        <List.Item
                            title="Manage Users"
                            titleStyle={styles.menuItemTitle}
                            left={(props) => (
                                <List.Icon {...props} icon="account-cog" />
                            )}
                            onPress={() => navigation.navigate("ManageUsers")}
                            style={styles.menuItem}
                        />
                    </List.Section>
                )}

                {/* Audit */}
                {userRole === "admin" && (
                    <List.Section>
                        <List.Subheader style={styles.sectionHeader}>
                            Audit
                        </List.Subheader>
                        <List.Item
                            title="Access Log"
                            titleStyle={styles.menuItemTitle}
                            left={(props) => (
                                <List.Icon {...props} icon="shield-account" />
                            )}
                            onPress={() => navigation.navigate("AccessLogs")}
                            style={styles.menuItem}
                        />
                    </List.Section>
                )}
            </ScrollView>

            <Divider style={styles.divider} />

            <View style={styles.footer}>
                <Button
                    mode="outlined"
                    icon="logout"
                    onPress={logout}
                    style={styles.logoutButton}
                    labelStyle={styles.logoutButtonLabel}
                >
                    Logout
                </Button>
            </View>
        </DrawerContentScrollView>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: "#f8fafc",
    },
    contentContainer: {
        flex: 1,
    },
    header: {
        padding: 12,
        paddingTop: 16,
    },
    title: {
        color: "#1a1a1a",
        fontWeight: "600",
        fontSize: 20,
    },
    subtitle: {
        color: "#4b5563",
        marginTop: 2,
        fontSize: 14,
    },
    divider: {
        marginVertical: 6,
    },
    menuContainer: {
        flex: 1,
    },
    sectionHeader: {
        color: "#6b7280",
        fontSize: 12,
        fontWeight: "600",
        paddingTop: 8,
        paddingBottom: 4,
    },
    menuItem: {
        paddingLeft: 4,
    },
    menuItemTitle: {
        fontSize: 14,
    },
    footer: {
        padding: 12,
    },
    logoutButton: {
        borderColor: "#ef4444",
    },
    logoutButtonLabel: {
        fontSize: 14,
    },
});

export default Sidebar;
