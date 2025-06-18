import React, { useState } from "react";
import {
  Typography,
  Card,
  CardContent,
  Button,
  TextField,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Switch,
  FormControlLabel,
  Grid,
} from "@mui/material";
import EditIcon from "@mui/icons-material/Edit";
import DeleteIcon from "@mui/icons-material/Delete";
import PersonAddIcon from "@mui/icons-material/PersonAdd";
import "./ManageUsersScreen.css";

const ManageUsersScreen = () => {
  const [users, setUsers] = useState([
    {
      id: 1,
      username: "admin",
      name: "Admin Laily",
      role: "admin",
      active: true,
    },
    {
      id: 2,
      username: "supervisor1",
      name: "Bruno Supervisor",
      role: "supervisor",
      active: true,
    },
    {
      id: 3,
      username: "operator1",
      name: "Aadi Operator",
      role: "operator",
      active: true,
    },
    {
      id: 4,
      username: "operator2",
      name: "Gozde Operator",
      role: "operator",
      active: false,
    },
  ]);

  const [open, setOpen] = useState(false);
  const [formMode, setFormMode] = useState("create");
  const [selectedUser, setSelectedUser] = useState(null);
  const [userForm, setUserForm] = useState({
    username: "",
    name: "",
    role: "operator",
    active: true,
    password: "",
    confirmPassword: "",
  });

  const handleOpenDialog = (mode, user = null) => {
    setFormMode(mode);
    if (user) {
      setSelectedUser(user);
      setUserForm({
        username: user.username,
        name: user.name,
        role: user.role,
        active: user.active,
        password: "",
        confirmPassword: "",
      });
    } else {
      setSelectedUser(null);
      setUserForm({
        username: "",
        name: "",
        role: "operator",
        active: true,
        password: "",
        confirmPassword: "",
      });
    }
    setOpen(true);
  };

  const handleCloseDialog = () => {
    setOpen(false);
  };

  const handleInputChange = (e) => {
    const { name, value, checked } = e.target;
    setUserForm({
      ...userForm,
      [name]: name === "active" ? checked : value,
    });
  };

  const handleSaveUser = () => {
    if (formMode === "create") {
      const newUser = {
        id: users.length + 1,
        ...userForm,
      };
      setUsers([...users, newUser]);
    } else {
      const updatedUsers = users.map((user) =>
        user.id === selectedUser.id ? { ...user, ...userForm } : user
      );
      setUsers(updatedUsers);
    }
    handleCloseDialog();
  };

  const handleDeleteUser = (userId) => {
    if (window.confirm("Are you sure you want to delete this user?")) {
      setUsers(users.filter((user) => user.id !== userId));
    }
  };

  return (
    <div className="manage-users-container">
      <Typography variant="h5" className="page-title">
        Manage Users
      </Typography>

      <Card>
        <CardContent>
          <div className="table-actions">
            <Button
              variant="contained"
              color="primary"
              startIcon={<PersonAddIcon />}
              onClick={() => handleOpenDialog("create")}
            >
              Add User
            </Button>
          </div>

          <TableContainer component={Paper}>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>Username</TableCell>
                  <TableCell>Name</TableCell>
                  <TableCell>Role</TableCell>
                  <TableCell>Status</TableCell>
                  <TableCell>Actions</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {users.map((user) => (
                  <TableRow key={user.id}>
                    <TableCell>{user.username}</TableCell>
                    <TableCell>{user.name}</TableCell>
                    <TableCell>
                      <span className={`role-badge ${user.role}`}>
                        {user.role.charAt(0).toUpperCase() + user.role.slice(1)}
                      </span>
                    </TableCell>
                    <TableCell>
                      <span
                        className={`status-badge ${
                          user.active ? "active" : "inactive"
                        }`}
                      >
                        {user.active ? "Active" : "Inactive"}
                      </span>
                    </TableCell>
                    <TableCell>
                      <IconButton
                        color="primary"
                        title="Edit User"
                        onClick={() => handleOpenDialog("edit", user)}
                      >
                        <EditIcon />
                      </IconButton>
                      <IconButton
                        color="error"
                        title="Delete User"
                        onClick={() => handleDeleteUser(user.id)}
                      >
                        <DeleteIcon />
                      </IconButton>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        </CardContent>
      </Card>

      {/* User Form Dialog */}
      <Dialog open={open} onClose={handleCloseDialog} maxWidth="sm" fullWidth>
        <DialogTitle>
          {formMode === "create" ? "Create New User" : "Edit User"}
        </DialogTitle>
        <DialogContent>
          <Grid container spacing={2}>
            <Grid item xs={12} sm={6}>
              <TextField
                name="username"
                label="Username"
                value={userForm.username}
                onChange={handleInputChange}
                fullWidth
                margin="normal"
                disabled={formMode === "edit"}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                name="name"
                label="Full Name"
                value={userForm.name}
                onChange={handleInputChange}
                fullWidth
                margin="normal"
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <FormControl fullWidth margin="normal">
                <InputLabel>Role</InputLabel>
                <Select
                  name="role"
                  value={userForm.role}
                  onChange={handleInputChange}
                  label="Role"
                >
                  <MenuItem value="admin">Admin</MenuItem>
                  <MenuItem value="supervisor">Supervisor</MenuItem>
                  <MenuItem value="operator">Operator</MenuItem>
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12} sm={6}>
              <FormControlLabel
                control={
                  <Switch
                    name="active"
                    checked={userForm.active}
                    onChange={handleInputChange}
                    color="primary"
                  />
                }
                label="Active"
                className="status-switch"
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                name="password"
                type="password"
                label="Password"
                value={userForm.password}
                onChange={handleInputChange}
                fullWidth
                margin="normal"
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                name="confirmPassword"
                type="password"
                label="Confirm Password"
                value={userForm.confirmPassword}
                onChange={handleInputChange}
                fullWidth
                margin="normal"
              />
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleCloseDialog}>Cancel</Button>
          <Button variant="contained" color="primary" onClick={handleSaveUser}>
            {formMode === "create" ? "Create User" : "Save Changes"}
          </Button>
        </DialogActions>
      </Dialog>
    </div>
  );
};

export default ManageUsersScreen;
