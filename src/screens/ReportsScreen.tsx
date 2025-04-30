import React, { useState, useEffect } from "react";
import { View, StyleSheet, Text, Platform } from "react-native";
import { DataTable, Button, TextInput } from "react-native-paper";
import { format } from "date-fns";
import * as FileSystem from "expo-file-system";
import * as Sharing from "expo-sharing";
import { reportApi } from "../services/api";
import type { DailyReport } from "../types/index";

// Mock data for development
const mockReports: DailyReport[] = [
  {
    partName: "Part A",
    date: "2025-04-29",
    defective: 2,
    nonDefective: 198,
    totalImages: 200,
    modelConfidence: 0.95,
    modelThreshold: 0.8,
    avgAnalysisTime: 1.3,
    processTime: "45:20",
  },
  {
    partName: "Part A",
    date: "2025-04-27",
    defective: 0,
    nonDefective: 154,
    totalImages: 154,
    modelConfidence: 0.93,
    modelThreshold: 0.82,
    avgAnalysisTime: 1.5,
    processTime: "32:10",
  },
  {
    partName: "Part A",
    date: "2025-04-27",
    defective: 3,
    nonDefective: 187,
    totalImages: 190,
    modelConfidence: 0.94,
    modelThreshold: 0.8,
    avgAnalysisTime: 1.4,
    processTime: "41:30",
  },
  {
    partName: "Part A",
    date: "2025-04-26",
    defective: 1,
    nonDefective: 169,
    totalImages: 170,
    modelConfidence: 0.92,
    modelThreshold: 0.82,
    avgAnalysisTime: 1.6,
    processTime: "36:45",
  },
];

// Helper function to generate CSV from data
const generateCSV = (data: any[]): string => {
  const headers = Object.keys(data[0] || {}).join(",");

  const rows = data.map((item) =>
    Object.values(item)
      .map((value) => (typeof value === "string" ? `"${value}"` : value))
      .join(",")
  );

  return [headers, ...rows].join("\n");
};

export default function ReportsScreen() {
  const [searchQuery, setSearchQuery] = useState("");
  const [reports, setReports] = useState<DailyReport[]>(mockReports);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [selectedReport, setSelectedReport] = useState(null);
  const [hoveredId, setHoveredId] = useState(null);

  // Fetch reports from backend if available
  useEffect(() => {
    const fetchReports = async () => {
      try {
        setLoading(true);
        setError(null);

        try {
          const response = await reportApi.getDailyReports();
          setReports(response.data.data);
        } catch (fetchError) {
          console.log("Using mock data for reports");
          // Keep using mock data if API call fails
        }
      } catch (err) {
        setError("Failed to fetch reports. Using mock data.");
        console.error("Error fetching reports:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchReports();
  }, []);

  const handleExport = async () => {
    try {
      const csvContent = generateCSV(reports);

      if (Platform.OS === "web") {
        const blob = new Blob([csvContent], {
          type: "text/csv;charset=utf-8;",
        } as BlobPropertyBag);
        const url = URL.createObjectURL(blob);
        const link = document.createElement("a");
        link.href = url;
        link.setAttribute("download", "reports.csv");
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
      } else {
        const fileUri = `${FileSystem.documentDirectory}reports.csv`;
        await FileSystem.writeAsStringAsync(fileUri, csvContent);
        await Sharing.shareAsync(fileUri, {
          mimeType: "text/csv",
          dialogTitle: "Export Reports",
        });
      }
    } catch (error) {
      setError("Failed to export data. Please try again.");
      console.error("Export error:", error);
    }
  };

  const filteredReports = reports.filter((report) =>
    report.partName.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TextInput
          mode="outlined"
          placeholder="Search..."
          value={searchQuery}
          onChangeText={setSearchQuery}
          style={styles.searchInput}
        />
        <Button
          mode="contained"
          onPress={handleExport}
          icon="file-export"
          style={styles.exportButton}
          loading={loading}
        >
          Export CSV
        </Button>
      </View>

      {error && <Text style={styles.errorText}>{error}</Text>}

      <DataTable style={styles.table}>
        <DataTable.Header style={styles.tableHeader}>
          <DataTable.Title style={styles.headerCell}>
            <Text style={styles.headerText}>Part Name</Text>
          </DataTable.Title>
          <DataTable.Title style={styles.headerCell}>
            <Text style={styles.headerText}>Date</Text>
          </DataTable.Title>
          <DataTable.Title style={styles.headerCell} numeric>
            <Text style={styles.headerText}>Defective</Text>
          </DataTable.Title>
          <DataTable.Title style={styles.headerCell} numeric>
            <Text style={styles.headerText}>Non-Defective</Text>
          </DataTable.Title>
          <DataTable.Title style={styles.headerCell} numeric>
            <Text style={styles.headerText}>Total Images</Text>
          </DataTable.Title>
          <DataTable.Title style={styles.headerCell} numeric>
            <Text style={styles.headerText}>Model Confidence</Text>
          </DataTable.Title>
          <DataTable.Title style={styles.headerCell} numeric>
            <Text style={styles.headerText}>Model Threshold</Text>
          </DataTable.Title>
          <DataTable.Title style={styles.headerCell} numeric>
            <Text style={styles.headerText}>Avg Analysis Time (s)</Text>
          </DataTable.Title>
          <DataTable.Title style={styles.headerCell} numeric>
            <Text style={styles.headerText}>Process Time (m)</Text>
          </DataTable.Title>
        </DataTable.Header>

        {filteredReports.map((report, index) => (
          <DataTable.Row key={index} style={styles.tableRow}>
            <DataTable.Cell style={styles.dataCell}>
              {report.partName}
            </DataTable.Cell>
            <DataTable.Cell style={styles.dataCell}>
              {report.date}
            </DataTable.Cell>
            <DataTable.Cell style={styles.dataCell} numeric>
              {report.defective}
            </DataTable.Cell>
            <DataTable.Cell style={styles.dataCell} numeric>
              {report.nonDefective}
            </DataTable.Cell>
            <DataTable.Cell style={styles.dataCell} numeric>
              {report.totalImages}
            </DataTable.Cell>
            <DataTable.Cell style={styles.dataCell} numeric>
              {report.modelConfidence}
            </DataTable.Cell>
            <DataTable.Cell style={styles.dataCell} numeric>
              {report.modelThreshold}
            </DataTable.Cell>
            <DataTable.Cell style={styles.dataCell} numeric>
              {report.avgAnalysisTime}
            </DataTable.Cell>
            <DataTable.Cell style={styles.dataCell} numeric>
              {report.processTime}
            </DataTable.Cell>
          </DataTable.Row>
        ))}
      </DataTable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#fff",
    padding: 20,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 20,
  },
  searchInput: {
    flex: 1,
    marginRight: 16,
    backgroundColor: "#fff",
  },
  exportButton: {
    backgroundColor: "#5F46BD",
  },
  table: {
    backgroundColor: "#fff",
    borderRadius: 4,
    overflow: "hidden",
  },
  errorText: {
    color: "red",
    marginBottom: 16,
    textAlign: "center",
  },
  tableHeader: {
    backgroundColor: "#f5f5f5",
    height: 56,
  },
  headerCell: {
    justifyContent: "center",
    padding: 0,
    paddingHorizontal: 8,
  },
  headerText: {
    fontSize: 14,
    fontWeight: "700",
    color: "rgba(28, 27, 31, 0.6)",
    fontFamily: 'Roboto, "Helvetica Neue", Helvetica, Arial, sans-serif',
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
    paddingHorizontal: 8,
  },
});
