import type LoginData from "@/models/LoginData";
import type LoginResponseData from "@/models/LoginResponseData";
import type User from "@/models/User";
import { loginUser, logoutUser, refreshToken } from "@/services/AuthService";
import { create } from "zustand";
import { persist } from "zustand/middleware";

const LOCAL_KEY = "app_state";

type AuthState = {
  accessToken: string | null;
  tenantId: string | null;
  user: User | null;
  authStatus: boolean;
  authLoading: boolean;
  authInitialized: boolean;
  login: (loginData: LoginData) => Promise<LoginResponseData>;
  restoreSession: () => Promise<void>;
  logout: (silent?: boolean) => Promise<void>;
  checkLogin: () => boolean;
  changeLocalLoginData: (
    accessToken: string,
    user: User,
    authStatus: boolean,
  ) => void;
};

const useAuth = create<AuthState>()(
  persist(
    (set, get) => ({
      accessToken: null,
      tenantId: null,
      user: null,
      authStatus: false,
      authLoading: false,
      authInitialized: false,

      changeLocalLoginData: (accessToken, user, authStatus) => {
        set({
          accessToken,
          tenantId: user.tenantId,
          user,
          authStatus,
          authInitialized: true,
        });
      },

      login: async (loginData) => {
        set({
          accessToken: null,
          user: null,
          authStatus: false,
          authLoading: true,
        });
        try {
          const response = await loginUser(loginData);
          set({
            accessToken: response.accessToken,
            tenantId: response.user.tenantId,
            user: response.user,
            authStatus: true,
            authInitialized: true,
          });
          return response;
        } finally {
          set({ authLoading: false });
        }
      },

      restoreSession: async () => {
        if (get().authInitialized || get().authLoading) return;

        const tenantId = get().tenantId;
        if (!tenantId) {
          set({ authInitialized: true });
          return;
        }

        set({ authLoading: true });
        try {
          const response = await refreshToken(tenantId);
          set({
            accessToken: response.accessToken,
            tenantId: response.user.tenantId,
            user: response.user,
            authStatus: true,
          });
        } catch {
          set({
            accessToken: null,
            tenantId: null,
            user: null,
            authStatus: false,
          });
        } finally {
          set({ authLoading: false, authInitialized: true });
        }
      },

      logout: async () => {
        set({
          accessToken: null,
          user: null,
          authStatus: false,
          authLoading: true,
        });
        try {
          await logoutUser();
        } catch {
          // Local credentials are cleared even when the server cannot be reached.
          console.warn("Server logout failed; local auth state was cleared.");
        } finally {
          set({
            accessToken: null,
            tenantId: null,
            user: null,
            authStatus: false,
            authLoading: false,
            authInitialized: true,
          });
        }
      },

      checkLogin: () => Boolean(get().accessToken && get().authStatus),
    }),
    {
      name: LOCAL_KEY,
      version: 2,
      // The tenant code is not a credential and is needed to send the refresh request.
      // Access tokens and user data stay in memory only.
      partialize: (state) => ({ tenantId: state.tenantId }),
      // Discard the previous persisted access token and user object on upgrade.
      migrate: () => ({ tenantId: null }),
    },
  ),
);

export default useAuth;
