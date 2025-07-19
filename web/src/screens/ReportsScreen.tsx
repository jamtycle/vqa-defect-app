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
  Card,
  CardContent,
  Select,
  MenuItem,
  InputLabel,
  FormControl,
  Tooltip,
} from "@mui/material";
import "./ReportsScreen.css";

const ReportsScreen = () => {
  const [reportDate, setReportDate] = useState("");
  const [reportType, setReportType] = useState("");

  const reportData = [
    {
      id: 1,
      part: "Part A",
      processed: 150,
      defective: 5,
      defectRate: "3.3%",
    },
    {
      id: 2,
      part: "Part B",
      processed: 200,
      defective: 8,
      defectRate: "4.0%",
    },
    {
      id: 3,
      part: "Part C",
      processed: 75,
      defective: 2,
      defectRate: "2.7%",
    },
  ];

  const summaryStats = {
    totalProcessed: 425,
    totalDefective: 15,
    overallDefectRate: "3.5%",
    efficiency: "96.5%",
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

  const handleGenerateReport = () => {
    // This could trigger backend report generation
    // For now, I 'll just show a notification that the report is being generated
    console.log("Generating report...");
    // TODO: Implement actual report generation via API (not sure how to do this-ask Bruno)
  };

  const handleExportReport = () => {
    try {
      const csvContent = generateCSV(reportData);
      const today = new Date().toISOString().split("T")[0];
      downloadCSV(csvContent, `report_${reportType || "general"}_${today}.csv`);
    } catch (error) {
      console.error("Error exporting CSV:", error);
    }
  };

  const handleDownloadPDF = () => {
    // This would require a PDF generation library like jsPDF
    console.log("Downloading PDF...");
    // TODO: Implement PDF generation
    // For now, I 'll just download the data as CSV with PDF naming (ask Bruno)
    try {
      const csvContent = generateCSV(reportData);
      const today = new Date().toISOString().split("T")[0];
      downloadCSV(
        csvContent,
        `report_${reportType || "general"}_${today}.pdf.csv`
      );
    } catch (error) {
      console.error("Error downloading PDF:", error);
    }
  };

  return (
    <Box className="reports-screen">
      <Typography variant="h4" className="page-title">
        Reports
      </Typography>

      {/* Report Configuration */}
      <Paper className="config-section">
        <Typography variant="h6" gutterBottom>
          Report Configuration
        </Typography>
        <Stack direction="row" spacing={2} flexWrap="wrap">
          <TextField
            label="Report Date"
            type="date"
            value={reportDate}
            onChange={(e) => setReportDate(e.target.value)}
            InputLabelProps={{ shrink: true }}
            className="config-date-field"
          />
          <FormControl className="config-select-field">
            <InputLabel id="report-type-label">Report Type</InputLabel>
            <Select
              labelId="report-type-label"
              value={reportType}
              label="Report Type"
              onChange={(e) => setReportType(e.target.value)}
            >
              <MenuItem value="">
                <em>Select Report Type</em>
              </MenuItem>
              <MenuItem value="daily">Daily Report</MenuItem>
              <MenuItem value="weekly">Weekly Report</MenuItem>
              <MenuItem value="monthly">Monthly Report</MenuItem>
            </Select>
          </FormControl>
        </Stack>
      </Paper>

      {/* Actions */}
      <Box className="actions-section">
        <Stack direction="row" spacing={2}>
          <Tooltip title="Generate the selected report">
            <Button
              variant="contained"
              color="primary"
              onClick={handleGenerateReport}
            >
              Generate Report
            </Button>
          </Tooltip>
          <Tooltip title="Working on progress">
            <Button
              variant="outlined"
              color="secondary"
              onClick={handleExportReport}
            >
              Export CSV
            </Button>
          </Tooltip>
          <Tooltip title="Working on progress">
            <Button variant="outlined" color="info" onClick={handleDownloadPDF}>
              Download PDF
            </Button>
          </Tooltip>
        </Stack>
      </Box>

      {/* Summary Cards */}
      <Box className="summary-section">
        <Stack direction="row" spacing={2} flexWrap="wrap">
          <Card className="summary-card">
            <CardContent>
              <Typography variant="h6" color="primary">
                Total Processed
              </Typography>
              <Typography variant="h4">
                {summaryStats.totalProcessed}
              </Typography>
            </CardContent>
          </Card>
          <Card className="summary-card">
            <CardContent>
              <Typography variant="h6" color="error">
                Total Defective
              </Typography>
              <Typography variant="h4">
                {summaryStats.totalDefective}
              </Typography>
            </CardContent>
          </Card>
          <Card className="summary-card">
            <CardContent>
              <Typography variant="h6" color="warning">
                Defect Rate
              </Typography>
              <Typography variant="h4">
                {summaryStats.overallDefectRate}
              </Typography>
            </CardContent>
          </Card>
          <Card className="summary-card">
            <CardContent>
              <Typography variant="h6" color="success">
                Efficiency
              </Typography>
              <Typography variant="h4">{summaryStats.efficiency}</Typography>
            </CardContent>
          </Card>
        </Stack>
      </Box>

      {/* Detailed Report Table */}
      <TableContainer component={Paper} className="table-container">
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>Part</TableCell>
              <TableCell align="right">Processed</TableCell>
              <TableCell align="right">Defective</TableCell>
              <TableCell align="right">Defect Rate</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {reportData.map((row) => (
              <TableRow key={row.id}>
                <TableCell>{row.part}</TableCell>
                <TableCell align="right">{row.processed}</TableCell>
                <TableCell align="right">{row.defective}</TableCell>
                <TableCell align="right">{row.defectRate}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>
    </Box>
  );
};

export default ReportsScreen;
