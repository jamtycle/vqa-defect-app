import axios from "axios";
import type { DailyReport } from "../types/index";
import type { User } from "../types/index";

const api = axios.create({
  baseURL: process.env.EXPO_PUBLIC_API_URL || "http://localhost:3000/api",
  headers: {
    "Content-Type": "application/json",
  },
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem("authToken");
  if (token && config.headers) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export const userApi = {
  getUsers: () => api.get<{ data: User[] }>("/users"),
  createUser: (userData: Omit<User, "id">) =>
    api.post<{ data: User }>("/users", userData),
  updateUser: (userId: string, userData: Partial<User>) =>
    api.put<{ data: User }>(`/users/${userId}`, userData),
  deleteUser: (userId: string) => api.delete(`/users/${userId}`),
};

export const processApi = {
  startProcess: (data: { camera: string; part: string }) =>
    api.post("/process/start", data),
  stopProcess: (processId: number) => api.post(`/process/${processId}/stop`),
  getActiveProcesses: () => api.get("/process/active"),
};

export const reportApi = {
  getDailyReports: () => api.get<{ data: DailyReport[] }>("/reports/daily"),
  getProcessHistory: () => api.get("/reports/history"),
  exportReportCSV: (filters: any) =>
    api.get("/reports/export", {
      params: filters,
      responseType: "blob",
    }),
};

export const accessLogsApi = {
  getLogs: (date?: string) => api.get("/access-logs", { params: { date } }),
  exportLogs: (date?: string) =>
    api.get("/access-logs/export", {
      params: { date },
      responseType: "blob",
    }),
};

export const authApi = {
  login: (credentials: { username: string; password: string }) =>
    api.post("/auth/login", credentials),
  logout: () => api.post("/auth/logout"),
};

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem("authToken");
      window.location.href = "/login";
    }
    return Promise.reject(error);
  }
);
