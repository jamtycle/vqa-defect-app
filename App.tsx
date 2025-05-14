import React from "react";
import { AuthProvider } from "./src/context/AuthContext";
import AppNavigator from "./src/navigation/AppNavigator";
import { Provider as PaperProvider } from "react-native-paper";

export default function App() {
    return (
        <PaperProvider>
            <AuthProvider>
                <AppNavigator />
            </AuthProvider>
        </PaperProvider>
    );
}
