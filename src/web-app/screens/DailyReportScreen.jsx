import React, { useState } from "react";
import {
  Typography,
  Card,
  CardContent,
  Grid,
  TextField,
  Button,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  IconButton,
} from "@mui/material";
import DownloadIcon from "@mui/icons-material/Download";
import PrintIcon from "@mui/icons-material/Print";
import "./DailyReportScreen.css";

const DailyReportScreen = () => {
  const [date, setDate] = useState(new Date().toISOString().split("T")[0]);
  const [reportData] = useState({
    totalProcesses: 5,
    totalImages: 423,
    defectiveImages: 27,
    defectRate: "6.38%",
    partBreakdown: [
      {
        part: "Part A",
        processes: 3,
        images: 289,
        defective: 18,
        rate: "6.23%",
      },
      {
        part: "Part B",
        processes: 2,
        images: 134,
        defective: 9,
        rate: "6.72%",
      },
    ],
  });

  return (
    <div className="daily-report-container">
      <Typography variant="h5" className="page-title">
        Daily Report
      </Typography>

      <Card className="filter-card">
        <CardContent>
          <Grid container spacing={2} alignItems="center">
            <Grid item xs={12} md={4}>
              <TextField
                label="Date"
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                fullWidth
                InputLabelProps={{
                  shrink: true,
                }}
              />
            </Grid>
            <Grid item xs={12} md={3}>
              <Button variant="contained" color="primary">
                Generate Report
              </Button>
            </Grid>
            <Grid item xs={12} md={5} className="report-actions">
              <Button
                variant="outlined"
                color="primary"
                startIcon={<DownloadIcon />}
              >
                Download PDF
              </Button>
              <Button
                variant="outlined"
                color="primary"
                startIcon={<PrintIcon />}
              >
                Print
              </Button>
            </Grid>
          </Grid>
        </CardContent>
      </Card>

      <Grid container spacing={3} className="report-stats">
        <Grid item xs={12} md={3}>
          <Card className="stat-card">
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Total Processes
              </Typography>
              <Typography variant="h3" className="stat-value">
                {reportData.totalProcesses}
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} md={3}>
          <Card className="stat-card">
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Total Images
              </Typography>
              <Typography variant="h3" className="stat-value">
                {reportData.totalImages}
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} md={3}>
          <Card className="stat-card">
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Defective Images
              </Typography>
              <Typography variant="h3" className="stat-value">
                {reportData.defectiveImages}
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} md={3}>
          <Card className="stat-card">
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Defect Rate
              </Typography>
              <Typography variant="h3" className="stat-value">
                {reportData.defectRate}
              </Typography>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      <Card>
        <CardContent>
          <Typography variant="h6" gutterBottom>
            Part Breakdown
          </Typography>
          <TableContainer component={Paper}>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>Part</TableCell>
                  <TableCell>Processes</TableCell>
                  <TableCell>Images</TableCell>
                  <TableCell>Defective</TableCell>
                  <TableCell>Defect Rate</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {reportData.partBreakdown.map((row, index) => (
                  <TableRow key={index}>
                    <TableCell>{row.part}</TableCell>
                    <TableCell>{row.processes}</TableCell>
                    <TableCell>{row.images}</TableCell>
                    <TableCell>{row.defective}</TableCell>
                    <TableCell>{row.rate}</TableCell>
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

export default DailyReportScreen;
