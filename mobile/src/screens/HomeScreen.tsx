import React, { useEffect, useState } from "react";
import {
    View,
    Text,
    TouchableOpacity,
    TextInput,
    FlatList,
    useWindowDimensions,
} from "react-native";
import { Picker } from "@react-native-picker/picker";
import Sidebar from "../components/Sidebar";
import { useAuth } from "../context/AuthContext";
import { useNavigation } from "@react-navigation/native";
import homeStyles from "../styles/home.styles";

const HomeScreen = () => {
    const { logout } = useAuth();
    const navigation = useNavigation();
    const dimensions = useWindowDimensions();
    const isLargeScreen = dimensions.width >= 768;
    const [camera, setCamera] = useState("");
    const [part, setPart] = useState("");

    const recentImages = [
        { id: "1", name: "Part A" },
        { id: "2", name: "Part B" },
    ];

    const noDefectDays = [
        { name: "Part A", days: 28 },
        { name: "Part B", days: 14 },
    ];

    const handleNavigate = (route: string) => {
        console.log("Navigating to:", route);
    };

    return (
        <View style={homeStyles.container}>
            {/* Sidebar */}
            <Sidebar
                userRole="operator"
                logout={logout}
                navigation={navigation}
                isLargeScreen={isLargeScreen}
            />

            {/* Main Content */}
            <View style={homeStyles.content}>
                <Text style={homeStyles.title}>Home</Text>

                {/* Selectors + Button */}
                <View style={homeStyles.row}>
                    <View style={homeStyles.selectorGroup}>
                        <Text style={homeStyles.label}>Camera Selector</Text>
                        <View style={homeStyles.selector}>
                            <Picker
                                selectedValue={camera}
                                onValueChange={(value) => setCamera(value)}
                            >
                                <Picker.Item label="Select Camera" value="" />
                                <Picker.Item label="Camera 1" value="cam1" />
                                <Picker.Item label="Camera 2" value="cam2" />
                            </Picker>
                        </View>

                        <Text style={homeStyles.label}>Part Selector</Text>
                        <View style={homeStyles.selector}>
                            <Picker
                                selectedValue={part}
                                onValueChange={(value) => setPart(value)}
                            >
                                <Picker.Item label="Select Part" value="" />
                                <Picker.Item label="Part A" value="partA" />
                                <Picker.Item label="Part B" value="partB" />
                            </Picker>
                        </View>
                    </View>

                    <TouchableOpacity style={homeStyles.processButton}>
                        <Text style={homeStyles.buttonText}>
                            Start new process
                        </Text>
                    </TouchableOpacity>
                </View>

                <TouchableOpacity style={homeStyles.button}>
                    <Text style={homeStyles.buttonText}>Train new part</Text>
                </TouchableOpacity>

                {/* Days Without Defects */}
                <View style={homeStyles.section}>
                    <Text style={homeStyles.sectionTitle}>
                        Days without defective parts
                    </Text>
                    {noDefectDays.map((item, index) => (
                        <View key={index} style={homeStyles.tableRow}>
                            <Text style={homeStyles.tableCell}>
                                {item.name}
                            </Text>
                            <Text style={homeStyles.tableCell}>
                                {item.days}
                            </Text>
                        </View>
                    ))}
                </View>

                {/* Last Images */}
                <View style={homeStyles.section}>
                    <Text style={homeStyles.sectionTitle}>
                        Last images processed
                    </Text>
                    <FlatList
                        data={recentImages}
                        keyExtractor={(item) => item.id}
                        renderItem={({ item }) => (
                            <Text style={homeStyles.tableCell}>
                                {item.name}
                            </Text>
                        )}
                    />
                </View>
            </View>
        </View>
    );
};

export default HomeScreen;
