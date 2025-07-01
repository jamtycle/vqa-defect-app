import React, { createContext, useContext, useState, ReactNode } from "react";

export type TrainingStatus = "idle" | "in-progress" | "completed";

interface TrainingStatusContextType {
  status: TrainingStatus;
  message: string;
  setStatus: (status: TrainingStatus, message?: string) => void;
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

  const setStatus = (newStatus: TrainingStatus, msg?: string) => {
    setStatusState(newStatus);
    setMessage(msg || "");
  };

  return (
    <TrainingStatusContext.Provider value={{ status, message, setStatus }}>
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
