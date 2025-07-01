import { StyleSheet } from "react-native";

export default StyleSheet.create({
  container: {
    flex: 1,
    flexDirection: "row",
    backgroundColor: "#F5F7FA",
  },
  content: {
    flex: 1,
    padding: 20,
  },
  title: {
    fontSize: 28,
    fontWeight: "bold",
    marginBottom: 16,
    textAlign: "center",
    color: "#333",
  },
  row: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 16, // was 20
  },
  selectorContainer: {
    flex: 1,
    marginRight: 8, // was 10
  },
  selector: {
    height: 44, // was 48
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 6, // was 8
    paddingHorizontal: 8, // was 10
    backgroundColor: "#fff",
    justifyContent: "center",
  },
  button: {
    height: 44, // was 48
    paddingHorizontal: 12, // was 15
    borderRadius: 6, // was 8
    backgroundColor: "#5F46BD",
    justifyContent: "center",
    alignItems: "center",
    marginTop: 8, // was 10
  },
  buttonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "600",
  },
  section: {
    marginTop: 16, // was 20
    backgroundColor: "#ffffff",
    padding: 14, // was 16
    borderRadius: 8, // was 10
    shadowColor: "#00000010",
    shadowOpacity: 0.1,
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 4,
    elevation: 2,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "600",
    marginBottom: 8, // was 10
    color: "#333",
  },
  tableRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingVertical: 6, // was 8
    borderBottomWidth: 1,
    borderBottomColor: "#eee",
  },
  tableCell: {
    fontSize: 16,
    color: "#555",
  },
  selectorGroup: {
    flex: 1,
    marginRight: 10,
  },
  label: {
    fontSize: 14,
    marginBottom: 8,
    color: "#666",
  },
  processButton: {
    backgroundColor: "#5F46BD",
    padding: 15,
    borderRadius: 8,
    justifyContent: "center", // vertically center
    alignItems: "center", // horizontally center
  },
  tableHeader: {
    flexDirection: "row",
    backgroundColor: "#f5f5f5",
    borderBottomWidth: 1,
    borderBottomColor: "#E7E0EC",
    paddingHorizontal: 15,
  },
  tableHeaderText: {
    flex: 1,
    fontSize: 14,
    fontWeight: "600",
    color: "rgba(28, 27, 31, 0.87)",
    paddingVertical: 12,
    textAlign: "left",
  },
  tableHeaderTextCenter: {
    flex: 1,
    fontSize: 14,
    fontWeight: "600",
    color: "rgba(28, 27, 31, 0.87)",
    paddingVertical: 12,
    textAlign: "center",
  },
});
