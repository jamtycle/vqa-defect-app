import React, { useState, useEffect } from "react";
import { View, StyleSheet, Text, Platform } from "react-native";
import { DataTable, Button, TextInput } from "react-native-paper";
import { format } from "date-fns";
import * as FileSystem from "expo-file-system";
import * as Sharing from "expo-sharing";
import { reportApi } from "../services/api";
import type { DailyReport } from "../types/index";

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
  const [reports, setReports] = useState<DailyReport[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Fetch reports from backend
  useEffect(() => {
    const fetchReports = async () => {
      try {
        setLoading(true);
        setError(null);
        const response = await reportApi.getDailyReports();
        setReports(response.data.data);
      } catch (err) {
        setError("Failed to fetch reports. Please try again later.");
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
        <DataTable.Header>
          <DataTable.Title>Part Name</DataTable.Title>
          <DataTable.Title numeric>Date</DataTable.Title>
          <DataTable.Title numeric>Defective</DataTable.Title>
          <DataTable.Title numeric>Non-Defective</DataTable.Title>
          <DataTable.Title numeric>Total Images</DataTable.Title>
          <DataTable.Title numeric>Model Confidence</DataTable.Title>
          <DataTable.Title numeric>Model Threshold</DataTable.Title>
          <DataTable.Title numeric>Avg Analysis Time (s)</DataTable.Title>
          <DataTable.Title numeric>Process Time (m)</DataTable.Title>
        </DataTable.Header>

        {filteredReports.map((report, index) => (
          <DataTable.Row key={index}>
            <DataTable.Cell>{report.partName}</DataTable.Cell>
            <DataTable.Cell numeric>{report.date}</DataTable.Cell>
            <DataTable.Cell numeric>{report.defective}</DataTable.Cell>
            <DataTable.Cell numeric>{report.nonDefective}</DataTable.Cell>
            <DataTable.Cell numeric>{report.totalImages}</DataTable.Cell>
            <DataTable.Cell numeric>{report.modelConfidence}</DataTable.Cell>
            <DataTable.Cell numeric>{report.modelThreshold}</DataTable.Cell>
            <DataTable.Cell numeric>{report.avgAnalysisTime}</DataTable.Cell>
            <DataTable.Cell numeric>{report.processTime}</DataTable.Cell>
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
  },
  errorText: {
    color: "red",
    marginBottom: 16,
    textAlign: "center",
  },
});
