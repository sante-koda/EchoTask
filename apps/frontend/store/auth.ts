import { create } from "zustand";
import api from "@/lib/api";
import { setAccessToken as setToken, getAccessToken } from "@/lib/token";
import type { ApiResponse } from "@/types/api";
import type { AuthResponseData, RegisterRequest, User } from "@/types/auth";

interface AuthState {
  user: User | null;
  accessToken: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  setAccessToken: (token: string) => void;
  login: (email: string, password: string) => Promise<void>;
  register: (data: RegisterRequest) => Promise<void>;
  logout: () => Promise<void>;
  init: () => Promise<void>;
  clearAuth: () => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  accessToken: getAccessToken(),
  isAuthenticated: false,
  isLoading: true,

  setAccessToken: (token: string) => {
    setToken(token);
    set({ accessToken: token });
  },

  login: async (email: string, password: string) => {
    const response = await api.post<ApiResponse<AuthResponseData>>("/api/auth/login/", { email, password });
    const payload = response.data.data;
    if (!payload) {
      setToken(null);
      set({ user: null, accessToken: null, isAuthenticated: false, isLoading: false });
      throw new Error("Login response missing data");
    }
    setToken(payload.access);
    set({ user: payload.user, accessToken: payload.access, isAuthenticated: true, isLoading: false });
    document.cookie = "auth_valid=true; path=/; max-age=3600; SameSite=Lax";
  },

  register: async (formData: RegisterRequest) => {
    const response = await api.post<ApiResponse<AuthResponseData>>("/api/auth/register/", formData);
    const payload = response.data.data;
    if (!payload) {
      setToken(null);
      set({ user: null, accessToken: null, isAuthenticated: false, isLoading: false });
      throw new Error("Register response missing data");
    }
    setToken(payload.access);
    set({ user: payload.user, accessToken: payload.access, isAuthenticated: true, isLoading: false });
    document.cookie = "auth_valid=true; path=/; max-age=3600; SameSite=Lax";
  },

  logout: async () => {
    try {
      await api.post("/api/auth/logout/");
    } catch {
      // proceed with local logout regardless
    }
    setToken(null);
    set({ user: null, accessToken: null, isAuthenticated: false, isLoading: false });
    document.cookie = "auth_valid=; path=/; max-age=0; SameSite=Lax";
  },

  init: async () => {
    try {
      const refreshRes = await api.post<ApiResponse<AuthResponseData>>("/api/auth/refresh/");
      const payload = refreshRes.data.data;
      if (!payload) {
        setToken(null);
        set({ user: null, accessToken: null, isAuthenticated: false, isLoading: false });
        return;
      }
      setToken(payload.access);
      set({ user: payload.user, accessToken: payload.access, isAuthenticated: true, isLoading: false });
    } catch {
      setToken(null);
      set({ user: null, accessToken: null, isAuthenticated: false, isLoading: false });
    }
  },

  clearAuth: () => {
    setToken(null);
    set({ user: null, accessToken: null, isAuthenticated: false, isLoading: false });
    document.cookie = "auth_valid=; path=/; max-age=0; SameSite=Lax";
  },
}));
