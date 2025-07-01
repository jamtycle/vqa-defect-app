import React from "react";
import { View, StyleSheet } from "react-native";
import { Appbar, useTheme } from "react-native-paper";

interface AppHeaderProps {
  title: string;
  onMenuPress?: () => void;
}

const AppHeader: React.FC<AppHeaderProps> = ({ title, onMenuPress }) => {
  const theme = useTheme();

  return (
    <Appbar.Header
      style={[styles.header, { backgroundColor: theme.colors.surface }]}
      elevated
    >
      {onMenuPress && (
        <Appbar.Action icon="menu" onPress={onMenuPress} size={24} />
      )}
      <Appbar.Content title={title} titleStyle={styles.title} />
    </Appbar.Header>
  );
};

const styles = StyleSheet.create({
  header: {
    elevation: 2,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 1,
    height: 56,
  },
  title: {
    fontSize: 20,
    fontWeight: "500",
  },
});

export default AppHeader;
