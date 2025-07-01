import axios from "axios";
import type { DailyReport } from "../types/index";
import type { User } from "../types/index";

// Check if we should use real API or mock data
const isDevelopment = process.env.NODE_ENV !== "production";
const useApiEndpoint = process.env.REACT_APP_USE_API === "true";
const useMockData = isDevelopment && !useApiEndpoint;

// Mock data for development
const mockUsers: User[] = [
  {
    id: "1",
    username: "admin123",
    firstName: "Admin",
    lastName: "User",
    workerId: "W001",
    role: "admin",
  },
  {
    id: "2",
    username: "operator1",
    firstName: "Operator",
    lastName: "User",
    workerId: "W002",
    role: "operator",
  },
  {
    id: "3",
    username: "supervisor",
    firstName: "Supervisor",
    lastName: "User",
    workerId: "W003",
    role: "supervisor",
  },
];

const mockDailyReports: DailyReport[] = [
  {
    partName: "Part A",
    date: "2024-01-15",
    defective: 5,
    nonDefective: 145,
    totalImages: 150,
    modelConfidence: 0.957,
    modelThreshold: 0.85,
    avgAnalysisTime: 1.2,
    processTime: "02:30:00",
  },
  {
    partName: "Part B",
    date: "2024-01-14",
    defective: 8,
    nonDefective: 192,
    totalImages: 200,
    modelConfidence: 0.943,
    modelThreshold: 0.85,
    avgAnalysisTime: 1.1,
    processTime: "03:15:00",
  },
];

// Mock API functions
const createMockPromise = <T>(data: T, delay = 300) =>
  new Promise<{ data: T }>((resolve) =>
    setTimeout(() => resolve({ data }), delay)
  );

const api = useMockData
  ? null
  : axios.create({
      baseURL: process.env.REACT_APP_API_URL || "http://localhost:3000/api",
      headers: {
        "Content-Type": "application/json",
      },
    });

if (api) {
  api.interceptors.request.use((config) => {
    const token = localStorage.getItem("authToken");
    if (token && config.headers) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  });
}

export const userApi = {
  getUsers: () => {
    if (useMockData) {
      console.log("Using mock user data");
      return createMockPromise(mockUsers);
    }
    return api!.get<{ data: User[] }>("/users");
  },
  createUser: (userData: Omit<User, "id">) => {
    if (useMockData) {
      const newUser: User = { ...userData, id: String(Date.now()) };
      mockUsers.push(newUser);
      return createMockPromise(newUser);
    }
    return api!.post<{ data: User }>("/users", userData);
  },
  updateUser: (userId: string, userData: Partial<User>) => {
    if (useMockData) {
      const index = mockUsers.findIndex((u) => u.id === userId);
      if (index >= 0) {
        mockUsers[index] = { ...mockUsers[index], ...userData };
        return createMockPromise(mockUsers[index]);
      }
      throw new Error("User not found");
    }
    return api!.put<{ data: User }>(`/users/${userId}`, userData);
  },
  deleteUser: (userId: string) => {
    if (useMockData) {
      const index = mockUsers.findIndex((u) => u.id === userId);
      if (index >= 0) {
        mockUsers.splice(index, 1);
        return createMockPromise({ success: true });
      }
      throw new Error("User not found");
    }
    return api!.delete(`/users/${userId}`);
  },
};

export const processApi = {
  startProcess: (data: { camera: string; part: string }) => {
    if (useMockData) {
      console.log("Mock: Starting process with", data);
      return createMockPromise({ processId: Date.now(), status: "started" });
    }
    return api!.post("/process/start", data);
  },
  stopProcess: (processId: number) => {
    if (useMockData) {
      console.log("Mock: Stopping process", processId);
      return createMockPromise({ processId, status: "stopped" });
    }
    return api!.post(`/process/${processId}/stop`);
  },
  getActiveProcesses: () => {
    if (useMockData) {
      return createMockPromise([]);
    }
    return api!.get("/process/active");
  },
};

export const reportApi = {
  getDailyReports: () => {
    if (useMockData) {
      console.log("Using mock daily reports");
      return createMockPromise(mockDailyReports);
    }
    return api!.get<{ data: DailyReport[] }>("/reports/daily");
  },
  getProcessHistory: () => {
    if (useMockData) {
      return createMockPromise([]);
    }
    return api!.get("/reports/history");
  },
  exportReportCSV: (filters: any) => {
    if (useMockData) {
      console.log("Mock: Exporting report CSV with filters", filters);
      return createMockPromise(
        new Blob(["mock,csv,data"], { type: "text/csv" })
      );
    }
    return api!.get("/reports/export", {
      params: filters,
      responseType: "blob",
    });
  },
};

export const accessLogsApi = {
  getLogs: (date?: string) => {
    if (useMockData) {
      console.log("Using mock access logs for date:", date);
      return createMockPromise([]);
    }
    return api!.get("/access-logs", { params: { date } });
  },
  exportLogs: (date?: string) => {
    if (useMockData) {
      console.log("Mock: Exporting access logs for date:", date);
      return createMockPromise(
        new Blob(["mock,log,data"], { type: "text/csv" })
      );
    }
    return api!.get("/access-logs/export", {
      params: { date },
      responseType: "blob",
    });
  },
};

export const authApi = {
  login: (credentials: { username: string; password: string }) => {
    if (useMockData) {
      console.log("Mock: Login attempt for", credentials.username);
      // Simulate login success
      const token = "mock-jwt-token";
      localStorage.setItem("authToken", token);
      return createMockPromise({
        token,
        user: { username: credentials.username },
      });
    }
    return api!.post("/auth/login", credentials);
  },
  logout: () => {
    if (useMockData) {
      console.log("Mock: Logout");
      localStorage.removeItem("authToken");
      return createMockPromise({ success: true });
    }
    return api!.post("/auth/logout");
  },
};

if (api) {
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
}

if (useMockData) {
  console.warn(
    "API Service: Using mock data - set REACT_APP_USE_API=true to use real API"
  );
}
