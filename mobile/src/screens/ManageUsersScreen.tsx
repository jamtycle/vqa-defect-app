import React, { useState } from "react";
import { View, Text, StyleSheet } from "react-native";
import { DataTable, Button, TextInput, IconButton } from "react-native-paper";
import AddUserModal from "../components/AddUserModal";
import UpdateUserModal from "../components/UpdateUserModal";
import type { User } from "../types/index";

// Mock data for development
const mockUsers: User[] = [
  {
    id: "1",
    username: "ai.deal",
    firstName: "Gozde",
    lastName: "Baran",
    workerId: "111111",
    role: "admin",
  },
];

export default function ManageUsersScreen() {
  const [users, setUsers] = useState<User[]>(mockUsers);
  const [searchQuery, setSearchQuery] = useState("");
  const [showAddModal, setShowAddModal] = useState(false);
  const [showUpdateModal, setShowUpdateModal] = useState(false);
  const [selectedUser, setSelectedUser] = useState<User | null>(null);

  const filteredUsers = users.filter((user) =>
    Object.values(user).some((value) =>
      String(value).toLowerCase().includes(searchQuery.toLowerCase())
    )
  );

  const handleAddUser = (newUser: Omit<User, "id">) => {
    const userWithId = {
      ...newUser,
      id: String(users.length + 1),
    };
    setUsers([...users, userWithId]);
    setShowAddModal(false);
  };

  const handleUpdateUser = (updatedUser: User) => {
    setUsers(
      users.map((user) => (user.id === updatedUser.id ? updatedUser : user))
    );
    setShowUpdateModal(false);
    setSelectedUser(null);
  };

  const handleDeleteUser = (userId: string) => {
    setUsers(users.filter((user) => user.id !== userId));
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View style={styles.searchContainer}>
          <IconButton icon="magnify" size={20} style={styles.searchIcon} />
          <TextInput
            placeholder="Search..."
            value={searchQuery}
            onChangeText={setSearchQuery}
            style={styles.searchInput}
            underlineColor="transparent"
            activeUnderlineColor="transparent"
          />
        </View>
        <Button
          mode="contained"
          onPress={() => setShowAddModal(true)}
          icon="account-plus"
          style={styles.addButton}
          labelStyle={styles.addButtonLabel}
        >
          Add User
        </Button>
      </View>

      <DataTable style={styles.table}>
        <DataTable.Header style={styles.tableHeader}>
          <DataTable.Title style={styles.headerCell}>
            <Text style={styles.headerText}>Username</Text>
          </DataTable.Title>
          <DataTable.Title style={styles.headerCell}>
            <Text style={styles.headerText}>First name</Text>
          </DataTable.Title>
          <DataTable.Title style={styles.headerCell}>
            <Text style={styles.headerText}>Last name</Text>
          </DataTable.Title>
          <DataTable.Title style={styles.headerCell}>
            <Text style={styles.headerText}>Worker ID</Text>
          </DataTable.Title>
          <DataTable.Title style={styles.actionHeaderCell}>
            <Text style={styles.headerText}>Actions</Text>
          </DataTable.Title>
        </DataTable.Header>

        {filteredUsers.map((user) => (
          <DataTable.Row key={user.id} style={styles.tableRow}>
            <DataTable.Cell style={styles.dataCell}>
              <Text style={styles.cellText}>{user.username}</Text>
            </DataTable.Cell>
            <DataTable.Cell style={styles.dataCell}>
              <Text style={styles.cellText}>{user.firstName}</Text>
            </DataTable.Cell>
            <DataTable.Cell style={styles.dataCell}>
              <Text style={styles.cellText}>{user.lastName}</Text>
            </DataTable.Cell>
            <DataTable.Cell style={styles.dataCell}>
              <Text style={styles.cellText}>{user.workerId}</Text>
            </DataTable.Cell>
            <DataTable.Cell style={styles.actionCell}>
              <IconButton
                icon="pencil"
                size={20}
                onPress={() => {
                  setSelectedUser(user);
                  setShowUpdateModal(true);
                }}
                style={styles.actionButton}
              />
              <IconButton
                icon="delete"
                size={20}
                onPress={() => handleDeleteUser(user.id!)}
                style={styles.actionButton}
              />
            </DataTable.Cell>
          </DataTable.Row>
        ))}
      </DataTable>

      <AddUserModal
        visible={showAddModal}
        onDismiss={() => setShowAddModal(false)}
        onSubmit={handleAddUser}
      />

      <UpdateUserModal
        visible={showUpdateModal}
        onDismiss={() => {
          setShowUpdateModal(false);
          setSelectedUser(null);
        }}
        onSubmit={handleUpdateUser}
        user={selectedUser}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    backgroundColor: "#fff",
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 20,
  },
  searchContainer: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    marginRight: 16,
    borderWidth: 1,
    borderColor: "#E0E0E0",
    borderRadius: 4,
    backgroundColor: "#fff",
  },
  searchIcon: {
    margin: 0,
  },
  searchInput: {
    flex: 1,
    backgroundColor: "transparent",
    height: 40,
  },
  addButton: {
    backgroundColor: "#6200ee",
    borderRadius: 4,
  },
  addButtonLabel: {
    fontSize: 14,
  },
  table: {
    backgroundColor: "#fff",
    borderRadius: 4,
    overflow: "hidden",
  },
  tableHeader: {
    backgroundColor: "#f5f5f5",
    height: 56,
    paddingHorizontal: 0,
  },
  headerCell: {
    justifyContent: "center",
    padding: 0,
    paddingHorizontal: 16,
  },
  headerText: {
    fontSize: 16,
    fontWeight: "700",
    color: "rgba(28, 27, 31, 0.6)",
    fontFamily: 'Roboto, "Helvetica Neue", Helvetica, Arial, sans-serif',
  },
  actionHeaderCell: {
    justifyContent: "flex-end",
    padding: 0,
    paddingHorizontal: 16,
  },
  tableRow: {
    borderBottomWidth: 1,
    borderBottomColor: "#E0E0E0",
    height: 56,
  },
  dataCell: {
    justifyContent: "center",
    alignItems: "flex-start",
    padding: 0,
    paddingHorizontal: 16,
  },
  cellText: {
    fontSize: 14,
    color: "rgba(28, 27, 31, 0.87)",
    fontFamily: 'Roboto, "Helvetica Neue", Helvetica, Arial, sans-serif',
    lineHeight: 22,
  },
  actionCell: {
    flexDirection: "row",
    justifyContent: "flex-end",
    padding: 0,
    paddingHorizontal: 16,
  },
  actionButton: {
    margin: 0,
  },
});
