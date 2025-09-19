import axios from "axios";

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL ||
  "https://accountabilitybackend.onrender.com/api/v1";

// Type definitions
interface TaskParams {
  status?: string;
  priority?: string;
  dueDate?: string;
  page?: number;
  limit?: number;
}

interface CreateTaskData {
  title: string;
  description?: string;
  dueDate: string;
  priority: "low" | "medium" | "high" | "urgent";
  taskListId?: string;
}

interface UpdateTaskData {
  title?: string;
  description?: string;
  dueDate?: string;
  priority?: "low" | "medium" | "high" | "urgent";
  status?: "pending" | "in_progress" | "completed" | "overdue";
}

interface CreateTaskListData {
  name: string;
  description?: string;
  color: string;
}

interface UpdateTaskListData {
  name?: string;
  description?: string;
  color?: string;
}

interface AddTaskToListData {
  title: string;
  description?: string;
  dueDate: string;
  priority: "low" | "medium" | "high" | "urgent";
}

interface AddSubtaskData {
  title: string;
  description?: string;
  dueDate: string;
  priority: "low" | "medium" | "high" | "urgent";
}

// Create axios instance
const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

// Add auth token to requests
api.interceptors.request.use((config) => {
  if (typeof window !== "undefined") {
    const token = localStorage.getItem("token");
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
  }
  return config;
});

// Handle auth errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401 && typeof window !== "undefined") {
      localStorage.removeItem("token");
      localStorage.removeItem("user");
      window.location.href = "/auth/login";
    }
    return Promise.reject(error);
  }
);

// Auth API
export const authAPI = {
  signup: (data: { name: string; email: string; password: string }) =>
    api.post("/auth/sign-up", data),
  signin: (data: { email: string; password: string }) =>
    api.post("/auth/sign-in", data),
};

// Task API
export const taskAPI = {
  getTasks: (params?: TaskParams) => api.get("/tasks", { params }),
  getTask: (id: string) => api.get(`/tasks/${id}`),
  createTask: (data: CreateTaskData) => api.post("/tasks", data),
  updateTask: (id: string, data: UpdateTaskData) =>
    api.put(`/tasks/${id}`, data),
  deleteTask: (id: string) => api.delete(`/tasks/${id}`),
  completeTask: (id: string) => api.patch(`/tasks/${id}/complete`),
};

// Task List API
export const taskListAPI = {
  getTaskLists: () => api.get("/task-lists"),
  getTaskListById: (taskListId: string) => api.get(`/task-lists/${taskListId}`),
  createTaskList: (data: CreateTaskListData) => api.post("/task-lists", data),
  updateTaskList: (taskListId: string, data: UpdateTaskListData) =>
    api.put(`/task-lists/${taskListId}`, data),
  deleteTaskList: (taskListId: string) =>
    api.delete(`/task-lists/${taskListId}`),
  addTaskToList: (taskListId: string, data: AddTaskToListData) =>
    api.post(`/task-lists/${taskListId}/tasks`, data),
  removeTaskFromList: (taskListId: string, taskId: string) =>
    api.delete(`/task-lists/${taskListId}/tasks/${taskId}`),
  getTaskListStats: () => api.get("/task-lists/stats"),
  // Subtask API
  addSubtask: (taskListId: string, taskId: string, data: AddSubtaskData) =>
    api.post(`/task-lists/${taskListId}/tasks/${taskId}/subtasks`, data),
  removeSubtask: (taskListId: string, taskId: string, subtaskId: string) =>
    api.delete(
      `/task-lists/${taskListId}/tasks/${taskId}/subtasks/${subtaskId}`
    ),
};

// Partner API
export const partnerAPI = {
  getPartners: () => api.get("/partners"),
  getPartnerRequests: () => api.get("/partners/requests"),
  sendPartnerRequest: (email: string) =>
    api.post("/partners/request", { email }),
  respondToRequest: (requestId: string, response: "accepted" | "rejected") =>
    api.patch(`/partners/requests/${requestId}`, { response }),
  removePartner: (partnerId: string) => api.delete(`/partners/${partnerId}`),
  searchUsers: (query: string) =>
    api.get("/partners/search", { params: { q: query } }),
  getPartnerTasks: (partnerId: string) =>
    api.get(`/partners/${partnerId}/tasks`),
};

export default api;
