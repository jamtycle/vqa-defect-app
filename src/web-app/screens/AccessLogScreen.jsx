import React, { useState } from "react";
import {
  Typography,
  Card,
  CardContent,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  TextField,
  Button,
  Grid,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  IconButton,
} from "@mui/material";
import FilterListIcon from "@mui/icons-material/FilterList";
import DownloadIcon from "@mui/icons-material/Download";
import "./AccessLogScreen.css";

const AccessLogScreen = () => {
  const [logs] = useState([
    {
      id: 1,
      username: "admin",
      action: "Login",
      details: "Successful login from 192.168.1.100",
      timestamp: new Date(Date.now() - 3600000),
    },
    {
      id: 2,
      username: "supervisor1",
      action: "Create Process",
      details: "Created new process for Part A",
      timestamp: new Date(Date.now() - 7200000),
    },
    {
      id: 3,
      username: "operator1",
      action: "Login",
      details: "Successful login from 192.168.1.102",
      timestamp: new Date(Date.now() - 10800000),
    },
    {
      id: 4,
      username: "admin",
      action: "User Management",
      details: "Created new user: operator2",
      timestamp: new Date(Date.now() - 86400000),
    },
    {
      id: 5,
      username: "supervisor1",
      action: "Logout",
      details: "User logged out",
      timestamp: new Date(Date.now() - 7180000),
    },
  ]);

  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [username, setUsername] = useState("");
  const [action, setAction] = useState("");
  const [showFilters, setShowFilters] = useState(false);

  const formatTimestamp = (date) => {
    return date.toLocaleDateString() + " " + date.toLocaleTimeString();
  };

  return (
    <div className="access-log-container">
      <Typography variant="h5" className="page-title">
        Access Log
      </Typography>

      <Card className="filter-card">
        <CardContent>
          <div className="filter-header">
            <Button
              startIcon={<FilterListIcon />}
              onClick={() => setShowFilters(!showFilters)}
              color="primary"
            >
              {showFilters ? "Hide Filters" : "Show Filters"}
            </Button>
            <Button startIcon={<DownloadIcon />} color="primary">
              Export Logs
            </Button>
          </div>

          {showFilters && (
            <Grid container spacing={2} className="filter-form">
              <Grid item xs={12} md={3}>
                <TextField
                  label="Start Date"
                  type="date"
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                  InputLabelProps={{ shrink: true }}
                  fullWidth
                  margin="normal"
                />
              </Grid>
              <Grid item xs={12} md={3}>
                <TextField
                  label="End Date"
                  type="date"
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                  InputLabelProps={{ shrink: true }}
                  fullWidth
                  margin="normal"
                />
              </Grid>
              <Grid item xs={12} md={3}>
                <TextField
                  label="Username"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  fullWidth
                  margin="normal"
                />
              </Grid>
              <Grid item xs={12} md={3}>
                <FormControl fullWidth margin="normal">
                  <InputLabel>Action</InputLabel>
                  <Select
                    value={action}
                    onChange={(e) => setAction(e.target.value)}
                    label="Action"
                  >
                    <MenuItem value="">All</MenuItem>
                    <MenuItem value="Login">Login</MenuItem>
                    <MenuItem value="Logout">Logout</MenuItem>
                    <MenuItem value="Create Process">Create Process</MenuItem>
                    <MenuItem value="User Management">User Management</MenuItem>
                  </Select>
                </FormControl>
              </Grid>
              <Grid item xs={12}>
                <div className="filter-actions">
                  <Button
                    variant="outlined"
                    color="secondary"
                    onClick={() => {
                      setStartDate("");
                      setEndDate("");
                      setUsername("");
                      setAction("");
                    }}
                  >
                    Clear Filters
                  </Button>
                  <Button variant="contained" color="primary">
                    Apply Filters
                  </Button>
                </div>
              </Grid>
            </Grid>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardContent>
          <TableContainer component={Paper}>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>Timestamp</TableCell>
                  <TableCell>Username</TableCell>
                  <TableCell>Action</TableCell>
                  <TableCell>Details</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {logs.map((log) => (
                  <TableRow key={log.id}>
                    <TableCell>{formatTimestamp(log.timestamp)}</TableCell>
                    <TableCell>{log.username}</TableCell>
                    <TableCell>
                      <span
                        className={`action-badge ${log.action
                          .replace(/\s+/g, "-")
                          .toLowerCase()}`}
                      >
                        {log.action}
                      </span>
                    </TableCell>
                    <TableCell>{log.details}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        </CardContent>
      </Card>
    </div>
  );
};

export default AccessLogScreen;
