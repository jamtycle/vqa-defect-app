import React, { useState } from "react";
import { View, TouchableOpacity, Alert } from "react-native";
import { Text, TextInput, Button, Checkbox } from "react-native-paper";
import { useAuth } from "../context/AuthContext";
import loginStyles from "../styles/login.styles";

export default function LoginScreen() {
    const [username, setUsername] = useState("");
    const [password, setPassword] = useState("");
    const [rememberMe, setRememberMe] = useState(false);
    const { login } = useAuth();

    const handleLogin = () => {
        // For testing, allow any username/password combination
        login(username);
        //TODO
        // In production, we want proper validation:
        // if (username && password) {
        //   login(username);
        // } else {
        //   Alert.alert("Error", "Please enter both username and password");
        // }
    };

    return (
        <View style={loginStyles.container}>
            <View style={loginStyles.card}>
                <Text style={loginStyles.title}>Welcome</Text>
                <Text style={loginStyles.subtitle}>
                    Please sign in to continue
                </Text>

                <TextInput
                    label="Username"
                    value={username}
                    mode="outlined"
                    onChangeText={setUsername}
                    style={loginStyles.input}
                    autoCapitalize="none"
                />

                <TextInput
                    label="Password"
                    value={password}
                    mode="outlined"
                    secureTextEntry
                    onChangeText={setPassword}
                    style={loginStyles.input}
                />

                <View style={loginStyles.row}>
                    <View style={loginStyles.checkboxContainer}>
                        <Checkbox
                            status={rememberMe ? "checked" : "unchecked"}
                            onPress={() => setRememberMe(!rememberMe)}
                        />
                        <Text style={loginStyles.remember}>Remember me</Text>
                    </View>

                    <TouchableOpacity>
                        <Text style={loginStyles.link}>Forgot password?</Text>
                    </TouchableOpacity>
                </View>

                <Button
                    mode="contained"
                    onPress={handleLogin}
                    style={loginStyles.button}
                >
                    Sign In
                </Button>

                <View style={loginStyles.footer}>
                    <Text>Don't have an account? </Text>
                    <TouchableOpacity>
                        <Text style={loginStyles.link}>Sign up</Text>
                    </TouchableOpacity>
                </View>
            </View>
        </View>
    );
}

console.log("Rendering LoginScreen");
