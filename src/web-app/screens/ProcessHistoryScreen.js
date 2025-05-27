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
  Button,
  IconButton,
} from "@mui/material";
import VisibilityIcon from "@mui/icons-material/Visibility";
import DownloadIcon from "@mui/icons-material/Download";
import "./ProcessHistoryScreen.css";

const ProcessHistoryScreen = () => {
  const [processes] = useState([
    {
      id: 1,
      name: "Process 1",
      startTime: new Date(Date.now() - 86400000),
      endTime: new Date(Date.now() - 79200000),
      status: "Completed",
      part: "Part A",
      totalImages: 145,
      defective: 12,
    },
    {
      id: 2,
      name: "Process 2",
      startTime: new Date(Date.now() - 172800000),
      endTime: new Date(Date.now() - 169200000),
      status: "Completed",
      part: "Part B",
      totalImages: 98,
      defective: 5,
    },
    {
      id: 3,
      name: "Process 3",
      startTime: new Date(Date.now() - 259200000),
      endTime: new Date(Date.now() - 252000000),
      status: "Completed",
      part: "Part A",
      totalImages: 112,
      defective: 0,
    },
  ]);

  const formatDate = (date) => {
    return date.toLocaleDateString() + " " + date.toLocaleTimeString();
  };

  const calculateDuration = (start, end) => {
    const diff = Math.abs(end - start);
    const hours = Math.floor(diff / (1000 * 60 * 60));
    const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
    return `${hours}h ${minutes}m`;
  };

  return (
    <div className="process-history-container">
      <Typography variant="h5" className="page-title">
        Process History
      </Typography>

      <Card>
        <CardContent>
          <TableContainer component={Paper}>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>Process Name</TableCell>
                  <TableCell>Part</TableCell>
                  <TableCell>Start Time</TableCell>
                  <TableCell>End Time</TableCell>
                  <TableCell>Duration</TableCell>
                  <TableCell>Images</TableCell>
                  <TableCell>Defective</TableCell>
                  <TableCell>Actions</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {processes.map((process) => (
                  <TableRow key={process.id}>
                    <TableCell>{process.name}</TableCell>
                    <TableCell>{process.part}</TableCell>
                    <TableCell>{formatDate(process.startTime)}</TableCell>
                    <TableCell>{formatDate(process.endTime)}</TableCell>
                    <TableCell>
                      {calculateDuration(process.startTime, process.endTime)}
                    </TableCell>
                    <TableCell>{process.totalImages}</TableCell>
                    <TableCell>{process.defective}</TableCell>
                    <TableCell>
                      <IconButton color="primary" title="View Details">
                        <VisibilityIcon />
                      </IconButton>
                      <IconButton color="primary" title="Download Report">
                        <DownloadIcon />
                      </IconButton>
                    </TableCell>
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

export default ProcessHistoryScreen;
