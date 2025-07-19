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
  IconButton,
  InputAdornment,
  Tooltip,
} from "@mui/material";
import FilterListIcon from "@mui/icons-material/FilterList";
import PersonSearchIcon from "@mui/icons-material/PersonSearch";
import "./AccessLogsScreen.css";

const sampleLogs = [
  {
    timestamp: "6/23/2025 5:59:34 PM",
    username: "admin",
    action: "Login",
    details: "Successful login from 192.168.1.100",
  },
  {
    timestamp: "6/23/2025 4:59:34 PM",
    username: "supervisor1",
    action: "Create Process",
    details: "Created new process for Part A",
  },
  {
    timestamp: "6/23/2025 3:59:34 PM",
    username: "operator1",
    action: "Login",
    details: "Successful login from 192.168.1.102",
  },
  {
    timestamp: "6/22/2025 6:59:34 PM",
    username: "admin",
    action: "User Management",
    details: "Created new user: operator2",
  },
  {
    timestamp: "6/23/2025 4:59:54 PM",
    username: "supervisor1",
    action: "Logout",
    details: "User logged out",
  },
];

const actionColors = {
  Login: "badge-blue",
  "Create Process": "badge-green",
  "User Management": "badge-yellow",
  Logout: "badge-gray",
};

const AccessLogsScreen = () => {
  const [showFilters, setShowFilters] = useState(true);
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [username, setUsername] = useState("");
  const [action, setAction] = useState("");
  const [filteredLogs, setFilteredLogs] = useState(sampleLogs);

  const handleClear = () => {
    setStartDate("");
    setEndDate("");
    setUsername("");
    setAction("");
    setFilteredLogs(sampleLogs); // Reset to show all logs
  };

  const handleApplyFilters = () => {
    let filtered = [...sampleLogs];

    // Filter by username
    if (username.trim()) {
      filtered = filtered.filter((log) =>
        log.username.toLowerCase().includes(username.toLowerCase())
      );
    }

    // Filter by action
    if (action.trim()) {
      filtered = filtered.filter((log) =>
        log.action.toLowerCase().includes(action.toLowerCase())
      );
    }

    // Filter by date range
    if (startDate || endDate) {
      filtered = filtered.filter((log) => {
        const logDate = new Date(log.timestamp);
        let passesFilter = true;

        if (startDate) {
          const start = new Date(startDate);
          passesFilter = passesFilter && logDate >= start;
        }

        if (endDate) {
          const end = new Date(endDate);
          end.setHours(23, 59, 59, 999); // Include the entire end date
          passesFilter = passesFilter && logDate <= end;
        }

        return passesFilter;
      });
    }

    setFilteredLogs(filtered);
  };

  const generateCSV = (data: any[]): string => {
    if (data.length === 0) return "";

    const headers = Object.keys(data[0]).join(",");
    const rows = data.map((item) =>
      Object.values(item)
        .map((value) => (typeof value === "string" ? `"${value}"` : value))
        .join(",")
    );

    return [headers, ...rows].join("\n");
  };

  const downloadCSV = (csvContent: string, filename: string) => {
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const link = document.createElement("a");
    const url = URL.createObjectURL(blob);
    link.setAttribute("href", url);
    link.setAttribute("download", filename);
    link.style.visibility = "hidden";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleExportLogs = () => {
    try {
      // Use the currently filtered logs for export
      const csvContent = generateCSV(filteredLogs);
      const today = new Date().toISOString().split("T")[0];
      downloadCSV(csvContent, `access_logs_${today}.csv`);
    } catch (error) {
      console.error("Error exporting access logs:", error);
    }
  };

  return (
    <Box className="accesslog-main-bg">
      <div className="accesslog-header-row">
        <Typography variant="h4" className="accesslog-title">
          Access Log
        </Typography>
        <Tooltip title="Working on progress">
          <Button
            variant="outlined"
            color="primary"
            onClick={handleExportLogs}
            className="accesslog-export-link"
            startIcon={<span className="material-icons">file_download</span>}
          >
            Export Logs
          </Button>
        </Tooltip>
      </div>
      <Paper className="accesslog-card">
        <div className="accesslog-filter-header">
          <Tooltip
            title={showFilters ? "Hide filter options" : "Show filter options"}
          >
            <Button
              className="accesslog-filter-toggle"
              startIcon={<FilterListIcon style={{ color: "#6c47ff" }} />}
              onClick={() => setShowFilters((v) => !v)}
            >
              {showFilters ? "Hide Filters" : "Show Filters"}
            </Button>
          </Tooltip>
        </div>
        {showFilters && (
          <div className="accesslog-filters-row">
            <TextField
              label="Start Date"
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              InputLabelProps={{ shrink: true }}
              className="accesslog-filter-input"
            />
            <TextField
              label="End Date"
              type="date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              InputLabelProps={{ shrink: true }}
              className="accesslog-filter-input"
            />
            <TextField
              label="Username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="accesslog-filter-input"
            />
            <TextField
              label=""
              placeholder="Action"
              value={action}
              onChange={(e) => setAction(e.target.value)}
              className="accesslog-filter-input"
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <PersonSearchIcon style={{ color: "#6c47ff" }} />
                  </InputAdornment>
                ),
              }}
            />
            <Tooltip title="Clear all filter fields">
              <Button
                className="accesslog-btn accesslog-btn-green"
                onClick={handleClear}
              >
                Clear Filters
              </Button>
            </Tooltip>
            <Tooltip title="Apply the selected filters">
              <Button
                className="accesslog-btn accesslog-btn-purple"
                variant="contained"
                onClick={handleApplyFilters}
              >
                Apply Filters
              </Button>
            </Tooltip>
          </div>
        )}
      </Paper>
      <Paper className="accesslog-table-card">
        <TableContainer>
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
              {filteredLogs.map((log, idx) => (
                <TableRow key={idx}>
                  <TableCell>{log.timestamp}</TableCell>
                  <TableCell>{log.username}</TableCell>
                  <TableCell>
                    <span
                      className={`accesslog-badge ${
                        actionColors[log.action as keyof typeof actionColors] ||
                        ""
                      }`}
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
      </Paper>
    </Box>
  );
};

export default AccessLogsScreen;
