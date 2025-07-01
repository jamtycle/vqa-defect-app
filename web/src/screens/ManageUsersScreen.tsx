import React, { useState } from "react";
import {
  Box,
  Typography,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Button,
  TextField,
  Paper,
  Stack,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Tooltip,
} from "@mui/material";
import { Edit, Delete, Add } from "@mui/icons-material";
import "./ManageUsersScreen.css";

interface User {
  id: number;
  username: string;
  role: string;
  status: string;
  lastLogin: string;
}

const ManageUsersScreen = () => {
  const [users, setUsers] = useState<User[]>([
    {
      id: 1,
      username: "admin123",
      role: "Admin",
      status: "Active",
      lastLogin: "2024-01-15 10:30:25",
    },
    {
      id: 2,
      username: "operator1",
      role: "Operator",
      status: "Active",
      lastLogin: "2024-01-15 09:15:42",
    },
    {
      id: 3,
      username: "supervisor",
      role: "Supervisor",
      status: "Inactive",
      lastLogin: "2024-01-14 16:45:12",
    },
  ]);

  const [openDialog, setOpenDialog] = useState(false);
  const [editingUser, setEditingUser] = useState<User | null>(null);
  const [formData, setFormData] = useState({
    username: "",
    role: "",
    status: "",
  });

  const handleAddUser = () => {
    setEditingUser(null);
    setFormData({ username: "", role: "", status: "Active" });
    setOpenDialog(true);
  };

  const handleEditUser = (user: User) => {
    setEditingUser(user);
    setFormData({
      username: user.username,
      role: user.role,
      status: user.status,
    });
    setOpenDialog(true);
  };

  const handleDeleteUser = (userId: number) => {
    if (window.confirm("Are you sure you want to delete this user?")) {
      setUsers(users.filter((user) => user.id !== userId));
    }
  };

  const handleSave = () => {
    if (editingUser) {
      // Update existing user
      setUsers(
        users.map((user) =>
          user.id === editingUser.id ? { ...user, ...formData } : user
        )
      );
    } else {
      // Add new user
      const newUser: User = {
        id: Math.max(...users.map((u) => u.id)) + 1,
        ...formData,
        lastLogin: "Never",
      };
      setUsers([...users, newUser]);
    }
    setOpenDialog(false);
  };

  const handleCancel = () => {
    setOpenDialog(false);
    setEditingUser(null);
    setFormData({ username: "", role: "", status: "" });
  };

  return (
    <Box className="manage-users-screen">
      <Typography variant="h4" className="page-title">
        Manage Users
      </Typography>

      {/* Add User Button */}
      <Box className="actions-section">
        <Tooltip title="Add a new user">
          <Button
            variant="contained"
            color="primary"
            startIcon={<Add />}
            onClick={handleAddUser}
          >
            Add New User
          </Button>
        </Tooltip>
      </Box>

      {/* Users Table */}
      <TableContainer component={Paper} className="table-container">
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>Username</TableCell>
              <TableCell>Role</TableCell>
              <TableCell>Status</TableCell>
              <TableCell>Last Login</TableCell>
              <TableCell>Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {users.map((user) => (
              <TableRow key={user.id}>
                <TableCell>{user.username}</TableCell>
                <TableCell>{user.role}</TableCell>
                <TableCell>
                  <span className={`status ${user.status.toLowerCase()}`}>
                    {user.status}
                  </span>
                </TableCell>
                <TableCell>{user.lastLogin}</TableCell>
                <TableCell>
                  <Stack direction="row" spacing={1}>
                    <Tooltip title="Edit user">
                      <IconButton
                        size="small"
                        onClick={() => handleEditUser(user)}
                      >
                        <Edit />
                      </IconButton>
                    </Tooltip>
                    <Tooltip title="Delete user">
                      <IconButton
                        size="small"
                        onClick={() => handleDeleteUser(user.id)}
                        color="error"
                      >
                        <Delete />
                      </IconButton>
                    </Tooltip>
                  </Stack>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>

      {/* Add/Edit User Dialog */}
      <Dialog open={openDialog} onClose={handleCancel} maxWidth="sm" fullWidth>
        <DialogTitle>{editingUser ? "Edit User" : "Add New User"}</DialogTitle>
        <DialogContent>
          <Stack spacing={3} sx={{ mt: 1 }}>
            <TextField
              label="Username"
              value={formData.username}
              onChange={(e) =>
                setFormData({ ...formData, username: e.target.value })
              }
              fullWidth
              required
            />
            <FormControl fullWidth required>
              <InputLabel>Role</InputLabel>
              <Select
                value={formData.role}
                label="Role"
                onChange={(e) =>
                  setFormData({ ...formData, role: e.target.value })
                }
              >
                <MenuItem value="Admin">Admin</MenuItem>
                <MenuItem value="Supervisor">Supervisor</MenuItem>
                <MenuItem value="Operator">Operator</MenuItem>
              </Select>
            </FormControl>
            <FormControl fullWidth required>
              <InputLabel>Status</InputLabel>
              <Select
                value={formData.status}
                label="Status"
                onChange={(e) =>
                  setFormData({ ...formData, status: e.target.value })
                }
              >
                <MenuItem value="Active">Active</MenuItem>
                <MenuItem value="Inactive">Inactive</MenuItem>
              </Select>
            </FormControl>
          </Stack>
        </DialogContent>
        <DialogActions>
          <Tooltip title="Cancel and close">
            <Button onClick={handleCancel}>Cancel</Button>
          </Tooltip>
          <Tooltip title={editingUser ? "Update user details" : "Add new user"}>
            <Button
              onClick={handleSave}
              variant="contained"
              disabled={
                !formData.username || !formData.role || !formData.status
              }
            >
              {editingUser ? "Update" : "Add"}
            </Button>
          </Tooltip>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default ManageUsersScreen;
