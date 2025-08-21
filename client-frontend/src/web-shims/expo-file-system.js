// Web shim for expo-file-system
export const documentDirectory = "/";
export const cacheDirectory = "/cache/";

export const getInfoAsync = async (fileUri) => {
  return { exists: true, isDirectory: false };
};

export const readAsStringAsync = async (fileUri) => {
  return "";
};

export const writeAsStringAsync = async (fileUri, contents) => {
  return;
};

export const deleteAsync = async (fileUri) => {
  return;
};

export const makeDirectoryAsync = async (dirUri) => {
  return;
};

export const downloadAsync = async (uri, fileUri) => {
  return { uri: fileUri };
};
