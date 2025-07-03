import React, { createContext, useContext, useState, ReactNode } from "react";

export type TrainingStatus = "idle" | "in-progress" | "completed" | "error";
export type ModelType = "SIAMESE" | "RESNET";

interface TrainingStatusContextType {
  status: TrainingStatus;
  message: string;
  progress: number;
  modelType: ModelType | null;
  setStatus: (status: TrainingStatus, message?: string) => void;
  setProgress: (progress: number) => void;
  setModelType: (modelType: ModelType) => void;
  resetTraining: () => void;
}

const TrainingStatusContext = createContext<
  TrainingStatusContextType | undefined
>(undefined);

export const TrainingStatusProvider = ({
  children,
}: {
  children: ReactNode;
}) => {
  const [status, setStatusState] = useState<TrainingStatus>("idle");
  const [message, setMessage] = useState<string>("");
  const [progress, setProgressState] = useState<number>(0);
  const [modelType, setModelTypeState] = useState<ModelType | null>(null);

  const setStatus = (newStatus: TrainingStatus, msg?: string) => {
    setStatusState(newStatus);
    setMessage(msg || "");
  };

  const setProgress = (newProgress: number) => {
    setProgressState(newProgress);
  };

  const setModelType = (newModelType: ModelType) => {
    setModelTypeState(newModelType);
  };

  const resetTraining = () => {
    setStatusState("idle");
    setMessage("");
    setProgressState(0);
    setModelTypeState(null);
  };

  return (
    <TrainingStatusContext.Provider
      value={{
        status,
        message,
        progress,
        modelType,
        setStatus,
        setProgress,
        setModelType,
        resetTraining,
      }}
    >
      {children}
    </TrainingStatusContext.Provider>
  );
};

export const useTrainingStatus = () => {
  const context = useContext(TrainingStatusContext);
  if (!context) {
    throw new Error(
      "useTrainingStatus must be used within a TrainingStatusProvider"
    );
  }
  return context;
};
