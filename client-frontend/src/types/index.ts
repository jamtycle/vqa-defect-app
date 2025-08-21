export interface User {
  id?: string;
  username: string;
  firstName: string;
  lastName: string;
  workerId: string;
  role: "admin" | "supervisor" | "operator";
}

export interface DailyReport {
  partName: string;
  date: string;
  defective: number;
  nonDefective: number;
  totalImages: number;
  modelConfidence: number;
  modelThreshold: number;
  avgAnalysisTime: number;
  processTime: string;
}
