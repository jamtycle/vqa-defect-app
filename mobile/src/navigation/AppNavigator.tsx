import React, { useState } from "react";
import { NavigationContainer } from "@react-navigation/native";
import { createStackNavigator } from "@react-navigation/stack";
import { createDrawerNavigator } from "@react-navigation/drawer";
import { useWindowDimensions, Platform, View, StyleSheet } from "react-native";

import { useAuth } from "../context/AuthContext";
import Sidebar from "../components/Sidebar";
import AppHeader from "../components/AppHeader";

// Screen imports
import LoginScreen from "../screens/LoginScreen";
import ProcessScreen from "../screens/ProcessScreen";
import HistoryScreen from "../screens/HistoryScreen";
import ReportsScreen from "../screens/ReportsScreen";
import ManageUsersScreen from "../screens/ManageUsersScreen";
import AccessLogsScreen from "../screens/AccessLogsScreen";
import DashboardScreen from "../screens/DashboardScreen";
import PartTrainingScreen from "../screens/PartTrainingScreen";
const Drawer = createDrawerNavigator();
const Stack = createStackNavigator();

export type RootStackParamList = {
  Login: undefined;
  Process:
    | {
        isNewProcess?: boolean;
        selectedCamera?: string;
        selectedPart?: string;
      }
    | undefined;
  History: undefined;
  Reports: undefined;
  ManageUsers: undefined;
  AccessLogs: undefined;
  Dashboard: undefined;
  PartTraining: undefined;
};

const AuthStack: React.FC = () => (
  <Stack.Navigator>
    <Stack.Screen
      name="Login"
      component={LoginScreen}
      options={{ headerShown: false }}
    />
  </Stack.Navigator>
);

const AdminDrawer: React.FC = () => {
  const { user, logout } = useAuth();
  const dimensions = useWindowDimensions();
  const isLargeScreen = dimensions.width >= 768;
  const [isDrawerOpen, setIsDrawerOpen] = useState(isLargeScreen);

  const resolvedRole = user?.role || "operator";

  return (
    <Drawer.Navigator
      initialRouteName="Dashboard"
      screenOptions={{
        drawerType: isLargeScreen
          ? isDrawerOpen
            ? "permanent"
            : "slide"
          : "slide",
        drawerStyle: {
          width: 280,
          backgroundColor: "#f8fafc",
        },
        header: ({ navigation, route, options }) => {
          const title =
            options.title !== undefined ? options.title : route.name;
          return (
            <AppHeader
              title={title}
              onMenuPress={() => {
                if (isLargeScreen) {
                  setIsDrawerOpen(!isDrawerOpen);
                } else {
                  navigation.toggleDrawer();
                }
              }}
            />
          );
        },
        overlayColor: "rgba(0, 0, 0, 0.5)",
        swipeEnabled: !isLargeScreen,
      }}
      drawerContent={(props) => (
        <Sidebar
          {...props}
          userRole={resolvedRole}
          logout={logout}
          isLargeScreen={isLargeScreen}
        />
      )}
    >
      {/* MAIN */}
      <Drawer.Screen
        name="Dashboard"
        component={DashboardScreen}
        options={{ title: "Dashboard" }}
      />

      {/* ANALYSIS */}
      <Drawer.Screen
        name="Process"
        component={ProcessScreen}
        options={{ title: "Start New Process" }}
      />
      <Drawer.Screen
        name="History"
        component={HistoryScreen}
        options={{ title: "Process History" }}
      />
      <Drawer.Screen
        name="PartTraining"
        component={PartTrainingScreen}
        options={{ title: "Part Training" }}
      />

      {/* REPORTS + CONFIGURATION */}
      {user && ["supervisor", "admin"].includes(user.role) && (
        <Drawer.Screen
          name="Reports"
          component={ReportsScreen}
          options={{ title: "Reports" }}
        />
      )}

      {/* ADMIN */}
      <Drawer.Screen
        name="ManageUsers"
        component={ManageUsersScreen}
        options={{ title: "Manage Users" }}
      />
      {user?.role === "admin" && (
        <Drawer.Screen
          name="AccessLogs"
          component={AccessLogsScreen}
          options={{ title: "Access Logs" }}
        />
      )}
    </Drawer.Navigator>
  );
};

const AppNavigator: React.FC = () => {
  const { user } = useAuth();

  console.log("AppNavigator rendering, user:", user);

  return (
    <View style={styles.container}>
      <NavigationContainer>
        {!user ? <AuthStack /> : <AdminDrawer />}
      </NavigationContainer>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    width: "100%",
    height: "100%",
  },
});

export default AppNavigator;
