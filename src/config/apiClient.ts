import useAuth from "@/auth/store";
import { refreshToken } from "@/services/AuthService";
import axios from "axios";
import toast from "react-hot-toast";
import type LoginResponseData from "@/models/LoginResponseData";

const apiClient = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || "http://localhost:8787/api/v1",
  headers: {
    "Content-Type": "application/json",
  },
  withCredentials: true,
  timeout: 10000,
});

//every request: before
apiClient.interceptors.request.use((config) => {
  const isAuthEndpoint = config.url?.includes("/auth/") ?? false;
  const { accessToken, tenantId } = useAuth.getState();
  if (!isAuthEndpoint && accessToken) {
    config.headers.Authorization = `Bearer ${accessToken}`;
  } else {
    delete config.headers.Authorization;
  }
  const configuredTenant = config.headers["X-G-APP-Tenant-Id"];
  if (!configuredTenant && tenantId) {
    config.headers["X-G-APP-Tenant-Id"] = tenantId;
  }

  return config;
});

let sessionLogoutStarted = false;
let activeRefresh: Promise<LoginResponseData> | null = null;

function endSession() {
  if (sessionLogoutStarted) return;
  sessionLogoutStarted = true;
  toast.error("Your session has ended. Please sign in again.");
  void useAuth.getState().logout();
}

function refreshAccessToken() {
  if (!activeRefresh) {
    activeRefresh = refreshToken().finally(() => {
      activeRefresh = null;
    });
  }
  return activeRefresh;
}

// response interceptors
apiClient.interceptors.response.use(
  (response) => {
    if (
      response.config.url?.includes("/auth/login") ||
      response.config.url?.includes("/auth/refresh")
    ) {
      sessionLogoutStarted = false;
    }
    return response;
  },
  async (error) => {
    const status = error.response?.status;
    const is401 = status === 401;
    const original = error.config;
    const requestUrl = original?.url ?? "";
    const isAuthRequest = requestUrl.includes("/auth/");
    const isMutation = ["POST", "PUT", "PATCH", "DELETE"].includes(
      original?.method?.toUpperCase() ?? "",
    );

    if (isAuthRequest) {
      return Promise.reject(error);
    }

    if (status === 403) {
      return Promise.reject(error);
    }

    if (status === 404 && isMutation) {
      endSession();
      return Promise.reject(error);
    }

    if (!is401 || !original) {
      return Promise.reject(error);
    }

    if (original._retry) {
      endSession();
      return Promise.reject(error);
    }

    original._retry = true;
    //we will try to refresh the token:
    try {
      const loginResponse = await refreshAccessToken();
      const newToken = loginResponse.accessToken;
      if (!newToken) throw new Error("no access token received");
      useAuth
        .getState()
        .changeLocalLoginData(
          loginResponse.accessToken,
          loginResponse.user,
          true,
        );
      original.headers.Authorization = `Bearer ${newToken}`;
      return apiClient(original);
    } catch (error) {
      endSession();
      return Promise.reject(error);
    }
  },
);

export default apiClient;
