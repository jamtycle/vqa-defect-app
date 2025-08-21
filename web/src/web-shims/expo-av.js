// Web shim for expo-av
export const Audio = {
  Sound: {
    createAsync: async (source) => {
      const audio = new Audio();
      if (typeof source === "string") {
        audio.src = source;
      } else if (source && typeof source === "object") {
        // Handle require('../assets/sound.wav') format
        audio.src = source;
      }
      return { sound: audio };
    },
  },
};

export const Video = {
  // Add video shims as needed
};
