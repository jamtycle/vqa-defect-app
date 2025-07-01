// Web shim for expo-notifications
export const requestPermissionsAsync = async () => {
  if ("Notification" in window) {
    return await Notification.requestPermission();
  }
  return { status: "denied" };
};

export const scheduleNotificationAsync = async ({ content, trigger }) => {
  if ("Notification" in window && Notification.permission === "granted") {
    const notification = new Notification(content.title, {
      body: content.body,
      icon: "/logo192.png",
    });
    return notification;
  }
  return null;
};
