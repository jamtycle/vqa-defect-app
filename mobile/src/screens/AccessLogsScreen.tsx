import React, { useState, useEffect } from "react";
import { View, StyleSheet } from "react-native";
import { DataTable, Button, TextInput } from "react-native-paper";
import DateTimePicker from "@react-native-community/datetimepicker";
import { Platform } from "react-native";
import { accessLogsApi } from "../services/api";

interface AccessLog {
  username: string;
  deviceName: string;
  date: string;
  status: "Login" | "Login failed attempt";
}

interface AccessLogsResponse {
  data: AccessLog[];
}

export default function AccessLogsScreen() {
  const [date, setDate] = useState(new Date());
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [logs, setLogs] = useState<AccessLog[]>([]);
  const [loading, setLoading] = useState(false);

  const fetchLogs = async () => {
    try {
      setLoading(true);
      const response = await accessLogsApi.getLogs(
        date.toISOString().split("T")[0]
      );
      const data = response.data as AccessLogsResponse;
      setLogs(data.data || []);
    } catch (error) {
      console.error("Error fetching access logs:", error);
      // TODO: Show error message to user
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLogs();
  }, [date]);

  const handleDateChange = (event: any, selectedDate?: Date) => {
    setShowDatePicker(false);
    if (selectedDate) {
      setDate(selectedDate);
    }
  };

  const handleExportCSV = async () => {
    try {
      const response = await accessLogsApi.exportLogs(
        date.toISOString().split("T")[0]
      );
      const blob = new Blob([response.data as BlobPart], {
        type: "text/csv;charset=utf-8;",
      });
      const link = document.createElement("a");
      link.href = URL.createObjectURL(blob);
      link.download = `access_logs_${date.toISOString().split("T")[0]}.csv`;
      link.click();
    } catch (error) {
      console.error("Error exporting access logs:", error);
      // TODO: Show error message to user
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TextInput
          mode="outlined"
          value={date.toLocaleDateString()}
          onPressIn={() => setShowDatePicker(true)}
          right={<TextInput.Icon icon="calendar" />}
          style={styles.datePicker}
          disabled={loading}
        />
        <Button
          mode="contained"
          icon="file-download"
          onPress={handleExportCSV}
          style={styles.exportButton}
          loading={loading}
          disabled={loading || logs.length === 0}
        >
          Export CSV
        </Button>
      </View>

      {showDatePicker && Platform.OS === "web" && (
        <input
          type="date"
          onChange={(e) => handleDateChange(null, new Date(e.target.value))}
          style={{ display: "none" }}
        />
      )}

      {showDatePicker && Platform.OS !== "web" && (
        <DateTimePicker value={date} mode="date" onChange={handleDateChange} />
      )}

      <DataTable>
        <DataTable.Header>
          <DataTable.Title>Username</DataTable.Title>
          <DataTable.Title>Device name</DataTable.Title>
          <DataTable.Title>Date</DataTable.Title>
          <DataTable.Title>Status</DataTable.Title>
        </DataTable.Header>

        {logs.map((log, index) => (
          <DataTable.Row
            key={index}
            style={
              log.status === "Login failed attempt"
                ? styles.failedRow
                : undefined
            }
          >
            <DataTable.Cell>{log.username}</DataTable.Cell>
            <DataTable.Cell>{log.deviceName}</DataTable.Cell>
            <DataTable.Cell>
              {new Date(log.date).toLocaleString()}
            </DataTable.Cell>
            <DataTable.Cell>{log.status}</DataTable.Cell>
          </DataTable.Row>
        ))}

        {logs.length === 0 && !loading && (
          <DataTable.Row>
            <DataTable.Cell>
              No access logs found for the selected date.
            </DataTable.Cell>
          </DataTable.Row>
        )}
      </DataTable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
    backgroundColor: "#fff",
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 16,
  },
  datePicker: {
    width: 200,
  },
  exportButton: {
    backgroundColor: "#6366F1",
  },
  failedRow: {
    backgroundColor: "#FEE2E2",
  },
});
