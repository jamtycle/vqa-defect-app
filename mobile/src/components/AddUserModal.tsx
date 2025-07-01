import React, { useState } from "react";
import { View, StyleSheet } from "react-native";
import { Modal, Portal, TextInput, Button, Text } from "react-native-paper";
import { Picker } from "@react-native-picker/picker";
import type { User } from "../types/index";

interface AddUserModalProps {
  visible: boolean;
  onDismiss: () => void;
  onSubmit: (user: Omit<User, "id">) => void;
}

export default function AddUserModal({
  visible,
  onDismiss,
  onSubmit,
}: AddUserModalProps) {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [workerId, setWorkerId] = useState("");
  const [role, setRole] = useState<User["role"]>("operator");
  const [error, setError] = useState("");

  const handleSubmit = () => {
    if (
      !username ||
      !password ||
      !confirmPassword ||
      !firstName ||
      !lastName ||
      !workerId
    ) {
      setError("All fields are required");
      return;
    }

    if (password !== confirmPassword) {
      setError("Passwords do not match");
      return;
    }

    onSubmit({
      username,
      firstName,
      lastName,
      workerId,
      role,
    });

    // Reset form
    setUsername("");
    setPassword("");
    setConfirmPassword("");
    setFirstName("");
    setLastName("");
    setWorkerId("");
    setRole("operator");
    setError("");
  };

  return (
    <Portal>
      <Modal
        visible={visible}
        onDismiss={onDismiss}
        contentContainerStyle={styles.container}
      >
        <Text style={styles.title}>Add User MODAL</Text>

        <TextInput
          placeholder="Username"
          value={username}
          onChangeText={setUsername}
          style={styles.input}
          underlineColor="transparent"
          activeUnderlineColor="transparent"
          mode="outlined"
        />

        <TextInput
          placeholder="Password"
          value={password}
          onChangeText={setPassword}
          secureTextEntry
          style={styles.input}
          underlineColor="transparent"
          activeUnderlineColor="transparent"
          mode="outlined"
        />

        <TextInput
          placeholder="Confirm Password"
          value={confirmPassword}
          onChangeText={setConfirmPassword}
          secureTextEntry
          style={styles.input}
          underlineColor="transparent"
          activeUnderlineColor="transparent"
          mode="outlined"
        />

        <View style={styles.row}>
          <TextInput
            placeholder="First Name"
            value={firstName}
            onChangeText={setFirstName}
            style={[styles.input, styles.halfInput]}
            underlineColor="transparent"
            activeUnderlineColor="transparent"
            mode="outlined"
          />

          <TextInput
            placeholder="Last Name"
            value={lastName}
            onChangeText={setLastName}
            style={[styles.input, styles.halfInput]}
            underlineColor="transparent"
            activeUnderlineColor="transparent"
            mode="outlined"
          />
        </View>

        <TextInput
          placeholder="Worker ID"
          value={workerId}
          onChangeText={setWorkerId}
          style={styles.input}
          underlineColor="transparent"
          activeUnderlineColor="transparent"
          mode="outlined"
        />

        <View style={styles.pickerContainer}>
          <Text style={styles.pickerLabel}>Role Selector</Text>
          <Picker
            selectedValue={role}
            onValueChange={(itemValue: User["role"]) => setRole(itemValue)}
            style={styles.picker}
          >
            <Picker.Item label="Operator" value="operator" />
            <Picker.Item label="Supervisor" value="supervisor" />
            <Picker.Item label="Admin" value="admin" />
          </Picker>
        </View>

        {error ? <Text style={styles.error}>{error}</Text> : null}

        <Button
          mode="contained"
          onPress={handleSubmit}
          style={styles.submitButton}
        >
          Add
        </Button>
      </Modal>
    </Portal>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: "white",
    padding: 20,
    margin: 20,
    borderRadius: 8,
    maxWidth: 400,
    alignSelf: "center",
  },
  title: {
    fontSize: 24,
    marginBottom: 20,
    textAlign: "center",
    color: "#1a1a1a",
  },
  input: {
    marginBottom: 12,
    backgroundColor: "white",
  },
  row: {
    flexDirection: "row",
    justifyContent: "space-between",
    gap: 12,
  },
  halfInput: {
    flex: 1,
  },
  pickerContainer: {
    marginBottom: 12,
    borderWidth: 1,
    borderColor: "#E0E0E0",
    borderRadius: 4,
    padding: 8,
  },
  pickerLabel: {
    fontSize: 14,
    color: "#666",
    marginBottom: 4,
  },
  picker: {
    marginTop: 0,
  },
  error: {
    color: "red",
    marginBottom: 12,
    textAlign: "center",
  },
  submitButton: {
    marginTop: 12,
    backgroundColor: "#6200ee",
  },
});
