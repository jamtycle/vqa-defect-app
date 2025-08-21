import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Pressable,
  ScrollView,
} from "react-native";
import { DataTable } from "react-native-paper";

interface ProcessHistory {
  id: number;
  partName: string;
  date: string;
  defective: number;
  nonDefective: number;
  modelConfidence: number;
  modelThreshold: number;
  totalImages: number;
  avgAnalysisTime: number;
  runTime: string;
  images: Array<{
    id: number;
    isDefective: boolean;
  }>;
}

export default function HistoryScreen() {
  const [selectedProcess, setSelectedProcess] = useState<ProcessHistory | null>(
    null
  );
  const [hoveredId, setHoveredId] = useState<number | null>(null);

  //TODO Mock data - replace with real data later
  const processHistory: ProcessHistory[] = [
    {
      id: 1,
      partName: "Part A",
      date: "2024-04-22",
      defective: 1,
      nonDefective: 160,
      modelConfidence: 0.95,
      modelThreshold: 0.8,
      totalImages: 161,
      avgAnalysisTime: 1.3,
      runTime: "01:30 minutes",
      images: Array.from({ length: 40 }, (_, i) => ({
        id: i + 1,
        isDefective: i === 18,
      })),
    },
  ];

  const renderDetailView = (process: ProcessHistory) => (
    <View style={styles.detailContainer}>
      <View style={styles.header}>
        <Text style={styles.title}>Part: {process.partName}</Text>
        <View style={styles.stats}>
          <Text>Non-Defective: {process.nonDefective}</Text>
          <Text>Defective: {process.defective}</Text>
          <Text>Total images analyzed: {process.totalImages}</Text>
          <Text>
            Avg analysis time per image: {process.avgAnalysisTime} seconds
          </Text>
          <Text>Model confidence: {process.modelConfidence}</Text>
          <Text>Model threshold: {process.modelThreshold}</Text>
          <Text>Run for {process.runTime}</Text>
        </View>
      </View>

      <ScrollView style={styles.imagesGrid}>
        <View style={styles.imageGrid}>
          {process.images.map((image) => (
            <View
              key={image.id}
              style={[
                styles.imageBox,
                { backgroundColor: image.isDefective ? "#ffcdd2" : "#b2dfdb" },
              ]}
            >
              <Text style={styles.imageIcon}>🖼️</Text>
            </View>
          ))}
        </View>
      </ScrollView>
    </View>
  );

  const renderListView = () => (
    <View style={styles.listContainer}>
      <View style={styles.tableHeader}>
        <Text style={styles.tableHeaderText}>Part Name</Text>
        <Text style={styles.tableHeaderTextCenter}>Date</Text>
        <Text style={styles.tableHeaderTextCenter}>Defective</Text>
        <Text style={styles.tableHeaderTextCenter}>Non-Defective</Text>
      </View>
      {processHistory.map((process) => (
        <Pressable
          key={process.id}
          onPress={() => setSelectedProcess(process)}
          onHoverIn={() => setHoveredId(process.id)}
          onHoverOut={() => setHoveredId(null)}
          style={[
            styles.tableRow,
            hoveredId === process.id && styles.tableRowHovered,
          ]}
        >
          <Text style={styles.tableCell}>{process.partName}</Text>
          <Text style={styles.tableCellCenter}>{process.date}</Text>
          <Text style={styles.tableCellCenter}>{process.defective}</Text>
          <Text style={styles.tableCellCenter}>{process.nonDefective}</Text>
        </Pressable>
      ))}
    </View>
  );

  return (
    <View style={styles.container}>
      {selectedProcess ? (
        <>
          <TouchableOpacity
            style={styles.backButton}
            onPress={() => setSelectedProcess(null)}
          >
            <Text style={styles.backButtonText}>← Back to History</Text>
          </TouchableOpacity>
          {renderDetailView(selectedProcess)}
        </>
      ) : (
        renderListView()
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#fff",
    width: "100%",
    minHeight: "100%",
    position: "relative",
  },
  listContainer: {
    flex: 1,
    overflow: "hidden",
  },
  detailContainer: {
    flex: 1,
    overflow: "hidden",
  },
  header: {
    marginBottom: 20,
  },
  title: {
    fontSize: 24,
    fontWeight: "bold",
    marginBottom: 10,
  },
  stats: {
    backgroundColor: "#f5f5f5",
    padding: 15,
    borderRadius: 8,
  },
  imagesGrid: {
    flex: 1,
  },
  imageGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    padding: 8,
  },
  imageBox: {
    width: 80,
    height: 80,
    justifyContent: "center",
    alignItems: "center",
    borderRadius: 4,
  },
  imageIcon: {
    fontSize: 24,
  },
  backButton: {
    marginBottom: 20,
  },
  backButtonText: {
    color: "#5F46BD",
    fontSize: 16,
    fontWeight: "500",
  },
  tableHeader: {
    flexDirection: "row",
    backgroundColor: "#f5f5f5",
    borderBottomWidth: 1,
    borderBottomColor: "#E7E0EC",
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  tableHeaderText: {
    flex: 1,
    fontSize: 14,
    fontWeight: "600",
    color: "rgba(28, 27, 31, 0.87)",
    textAlign: "left",
    paddingHorizontal: 8,
  },
  tableHeaderTextCenter: {
    flex: 1,
    fontSize: 14,
    fontWeight: "600",
    color: "rgba(28, 27, 31, 0.87)",
    textAlign: "center",
    paddingHorizontal: 8,
  },
  tableRow: {
    flexDirection: "row",
    backgroundColor: "#fff",
    borderBottomWidth: 1,
    borderBottomColor: "#E7E0EC",
    paddingHorizontal: 16,
    paddingVertical: 12,
    alignItems: "center",
    cursor: "pointer",
  },
  tableRowHovered: {
    backgroundColor: "#f0f0f5",
  },
  tableCell: {
    flex: 1,
    fontSize: 14,
    color: "rgb(28, 27, 31)",
    paddingHorizontal: 8,
    textAlign: "left",
  },
  tableCellCenter: {
    flex: 1,
    fontSize: 14,
    color: "rgb(28, 27, 31)",
    paddingHorizontal: 8,
    textAlign: "center",
  },
});
