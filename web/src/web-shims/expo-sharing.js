// Web shim for expo-sharing
export const isAvailableAsync = async () => {
  return "share" in navigator;
};

export const shareAsync = async (url, options = {}) => {
  if ("share" in navigator) {
    try {
      await navigator.share({
        title: options.dialogTitle || "Share",
        text: options.message || "",
        url: url,
      });
      return { status: "success" };
    } catch (error) {
      console.error("Error sharing:", error);
    }
  }

  // Fallback to opening a new window
  window.open(url, "_blank");
  return { status: "success" };
};
