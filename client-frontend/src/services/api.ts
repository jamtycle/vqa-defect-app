import axios from "axios";
import type { DailyReport } from "../types/index";
import type { User } from "../types/index";

// Check if we should use real API or mock data
const isDevelopment = (import.meta as any).env?.MODE !== "production";
const useApiEndpoint = (import.meta as any).env?.VITE_USE_API === "true";
const useMockData = false; // Disable mock data to use real backend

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
      baseURL:
        (import.meta as any).env?.VITE_API_URL || "http://localhost:3000/api",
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

// Training API
export const trainingApi = {
  startTraining: async (partId: string, modelType: "SIAMESE" | "RESNET") => {
    if (useMockData) {
      console.log(`Mock: Starting ${modelType} training for part ${partId}`);
      return createMockPromise({
        uuid: `mock-uuid-${Date.now()}`,
        state: "preparing",
        progress: 0,
      });
    }

    const baseUrl =
      (import.meta as any).env?.VITE_TRAINING_API_URL ||
      "http://localhost:8000";
    const response = await fetch(
      `${baseUrl}/train/perform?part_id=${partId}&model_type=${modelType}`,
      { method: "POST" }
    );

    if (!response.ok) {
      throw new Error(`Training start failed: ${response.statusText}`);
    }

    const data = await response.json();
    return { data: data.data };
  },

  checkTrainingStatus: async (
    uuid: string,
    modelType: "SIAMESE" | "RESNET"
  ) => {
    if (useMockData) {
      // Mock progressive training status
      const mockProgress = Math.min(100, (Date.now() % 60000) / 600); // 0-100 over 60 seconds
      console.log(
        `Mock: Checking ${modelType} training status for ${uuid}, progress: ${mockProgress}%`
      );

      if (mockProgress >= 99) {
        // Simulate training completion by throwing 404
        const error = new Error("Training completed");
        (error as any).response = { status: 404 };
        throw error;
      }

      return createMockPromise({
        state: mockProgress < 50 ? "training" : "finalizing",
        progress: mockProgress,
      });
    }

    const baseUrl =
      (import.meta as any).env?.VITE_TRAINING_API_URL ||
      "http://localhost:8000";
    const response = await fetch(`${baseUrl}/train/status?train_uuid=${uuid}`);

    if (response.status === 404) {
      const error = new Error("Training completed or not found");
      (error as any).response = { status: 404 };
      throw error;
    }

    if (!response.ok) {
      throw new Error(`Status check failed: ${response.statusText}`);
    }

    const data = await response.json();
    return { data: data.data };
  },

  // NEW: Upload training images
  uploadTrainingImages: async (
    partId: string,
    files: FileList,
    label: string = "defective"
  ) => {
    if (useMockData) {
      console.log(
        `Mock: Uploading ${files.length} training images for part ${partId}`
      );
      // Simulate upload delay
      await new Promise((resolve) => setTimeout(resolve, 1000));
      return createMockPromise({
        success: true,
        uploadedCount: files.length,
        message: `Successfully uploaded ${files.length} images`,
      });
    }

    const formData = new FormData();
    formData.append("part_id", partId);
    formData.append("label", label);

    // Add all files to FormData
    Array.from(files).forEach((file) => {
      formData.append("images", file);
    });

    const baseUrl =
      (import.meta as any).env?.VITE_TRAINING_API_URL ||
      "http://localhost:8000";

    const response = await fetch(`${baseUrl}/train/upload`, {
      method: "POST",
      body: formData,
    });

    if (!response.ok) {
      throw new Error(`Image upload failed: ${response.statusText}`);
    }

    const data = await response.json();
    return { data };
  },

  // NEW: Get training images for a part
  getTrainingImages: async (partId: string) => {
    if (useMockData) {
      console.log(`Mock: Getting training images for part ${partId}`);
      return createMockPromise({
        images: [
          {
            id: "1",
            filename: "image1.jpg",
            uploaded_at: "2024-01-15T10:00:00Z",
          },
          {
            id: "2",
            filename: "image2.jpg",
            uploaded_at: "2024-01-15T10:01:00Z",
          },
          {
            id: "3",
            filename: "image3.jpg",
            uploaded_at: "2024-01-15T10:02:00Z",
          },
        ],
        total: 3,
      });
    }

    const baseUrl =
      (import.meta as any).env?.VITE_TRAINING_API_URL ||
      "http://localhost:8000";

    const response = await fetch(`${baseUrl}/train/images?part_id=${partId}`);

    if (!response.ok) {
      throw new Error(`Failed to get training images: ${response.statusText}`);
    }

    const data = await response.json();
    return { data };
  },

  // NEW: Delete training image
  deleteTrainingImage: async (imageId: string) => {
    if (useMockData) {
      console.log(`Mock: Deleting training image ${imageId}`);
      return createMockPromise({
        success: true,
        message: "Image deleted successfully",
      });
    }

    const baseUrl =
      (import.meta as any).env?.VITE_TRAINING_API_URL ||
      "http://localhost:8000";

    const response = await fetch(`${baseUrl}/train/images/${imageId}`, {
      method: "DELETE",
    });

    if (!response.ok) {
      throw new Error(`Failed to delete image: ${response.statusText}`);
    }

    const data = await response.json();
    return { data };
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
    "API Service: Using mock data - set VITE_USE_API=true to use real API"
  );
}
