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
  Chip,
  IconButton,
  Tooltip,
} from "@mui/material";
import { Visibility, GetApp } from "@mui/icons-material";
import "./HistoryScreen.css";

const HistoryScreen = () => {
  const [searchTerm, setSearchTerm] = useState("");
  const [dateFilter, setDateFilter] = useState("");

  const historyData = [
    {
      id: 1,
      processId: "PROC-2024-001",
      part: "Part A",
      camera: "Camera 1",
      timestamp: "2024-01-15 14:30:25",
      result: "Pass",
      confidence: "98.5%",
      defectsFound: 0,
    },
    {
      id: 2,
      processId: "PROC-2024-002",
      part: "Part B",
      camera: "Camera 2",
      timestamp: "2024-01-15 14:35:12",
      result: "Fail",
      confidence: "87.2%",
      defectsFound: 3,
    },
    {
      id: 3,
      processId: "PROC-2024-003",
      part: "Part A",
      camera: "Camera 1",
      timestamp: "2024-01-15 14:40:45",
      result: "Pass",
      confidence: "95.8%",
      defectsFound: 0,
    },
    {
      id: 4,
      processId: "PROC-2024-004",
      part: "Part C",
      camera: "Camera 3",
      timestamp: "2024-01-15 14:45:33",
      result: "Fail",
      confidence: "76.3%",
      defectsFound: 2,
    },
  ];

  const getResultChip = (result: string) => {
    return (
      <Chip
        label={result}
        color={result === "Pass" ? "success" : "error"}
        size="small"
      />
    );
  };

  const handleViewDetails = (processId: string) => {
    // TODO: Implement detailed view modal or navigation (Bruno)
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

  const handleDownload = (processId: string) => {
    try {
      // Find the specific process
      const processData = historyData.find(
        (item) => item.processId === processId
      );

      if (processData) {
        // Create a detailed report for this specific process
        const reportData = [
          {
            ProcessID: processData.processId,
            Part: processData.part,
            Camera: processData.camera,
            Timestamp: processData.timestamp,
            Result: processData.result,
            Confidence: processData.confidence,
            DefectsFound: processData.defectsFound,
            GeneratedAt: new Date().toISOString(),
          },
        ];

        const csvContent = generateCSV(reportData);
        downloadCSV(csvContent, `process_report_${processId}.csv`);
      } else {
        console.error("Process not found:", processId);
      }
    } catch (error) {
      console.error("Error downloading report:", error);
    }
  };

  const filteredData = historyData.filter((item) => {
    // Text search filter
    const matchesSearch =
      searchTerm === "" ||
      item.processId.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.part.toLowerCase().includes(searchTerm.toLowerCase());

    // Date filter
    const matchesDate =
      dateFilter === "" ||
      (() => {
        // Parse the timestamp to get the date part
        const itemDate = item.timestamp.split(" ")[0];
        const filterDate = dateFilter; // Date filter is in YYYY-MM-DD format
        return itemDate === filterDate;
      })();

    return matchesSearch && matchesDate;
  });

  return (
    <Box className="history-screen">
      <Typography variant="h4" className="page-title">
        Process History
      </Typography>

      {/* Filters */}
      <Paper className="filters-section">
        <Typography variant="h6" gutterBottom>
          Filters
        </Typography>
        <Stack direction="row" spacing={2} flexWrap="wrap">
          <TextField
            label="Search Process ID or Part"
            variant="outlined"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="search-field"
          />
          <TextField
            label="Filter by Date"
            type="date"
            value={dateFilter}
            onChange={(e) => setDateFilter(e.target.value)}
            InputLabelProps={{ shrink: true }}
          />
        </Stack>
      </Paper>

      {/* History Table */}
      <TableContainer component={Paper} className="table-container">
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>Process ID</TableCell>
              <TableCell>Part</TableCell>
              <TableCell>Camera</TableCell>
              <TableCell>Timestamp</TableCell>
              <TableCell>Result</TableCell>
              <TableCell>Confidence</TableCell>
              <TableCell>Defects Found</TableCell>
              <TableCell>Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {filteredData.map((item) => (
              <TableRow key={item.id}>
                <TableCell>{item.processId}</TableCell>
                <TableCell>{item.part}</TableCell>
                <TableCell>{item.camera}</TableCell>
                <TableCell>{item.timestamp}</TableCell>
                <TableCell>{getResultChip(item.result)}</TableCell>
                <TableCell>{item.confidence}</TableCell>
                <TableCell>{item.defectsFound}</TableCell>
                <TableCell>
                  <Stack direction="row" spacing={1}>
                    <Tooltip title="Working on progress">
                      <IconButton
                        size="small"
                        onClick={() => handleViewDetails(item.processId)}
                      >
                        <Visibility />
                      </IconButton>
                    </Tooltip>
                    <Tooltip title="Working on progress">
                      <IconButton
                        size="small"
                        onClick={() => handleDownload(item.processId)}
                      >
                        <GetApp />
                      </IconButton>
                    </Tooltip>
                  </Stack>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>

      {filteredData.length === 0 && (
        <Box className="no-data">
          <Typography variant="body1" color="textSecondary">
            No process history found matching your criteria.
          </Typography>
        </Box>
      )}
    </Box>
  );
};

export default HistoryScreen;
