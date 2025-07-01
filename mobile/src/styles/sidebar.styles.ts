import { StyleSheet } from "react-native";

const sidebarStyles = StyleSheet.create({
  linksWrapper: {
    gap: 12,
  },
  container: {
    width: 240,
    height: "100%",
    backgroundColor: "#F9F9F9",
    paddingTop: 20,
    paddingHorizontal: 16,
    borderRightWidth: 1,
    borderColor: "#E0E0E0",
  },
  linkContainer: {
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderBottomWidth: 1,
    borderColor: "#E0E0E0",
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: "600",
    marginTop: 24,
    marginBottom: 8,
    color: "#888",
  },
  link: {
    fontSize: 16,
    color: "#5F27CD",
    paddingVertical: 6,
    paddingLeft: 4,
  },
});

export default sidebarStyles;
