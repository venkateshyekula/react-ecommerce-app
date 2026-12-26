import { useCallback, useMemo, useState, type ReactNode } from "react";
import { authService } from "../services/authService";
import type {
  AuthContextValue,
  AuthUser,
  RegisterPayload,
  UpdateProfilePayload,
  UserRole,
} from "../types/auth";
import {
  getFromStorage,
  removeFromStorage,
  setToStorage,
  STORAGE_KEYS,
} from "../utils/storage";
import { AuthContext } from "./AuthContextObject";

interface AuthProviderProps {
  children: ReactNode;
}

type StoredAuthUser = Partial<AuthUser> | null;

const DEFAULT_CUSTOMER_ROLE: UserRole = "CUSTOMER";

const normalizeStoredUser = (user: StoredAuthUser): AuthUser | null => {
  if (!user || !user.id || !user.name || !user.email) {
    return null;
  }

  return {
    id: user.id,
    name: user.name,
    email: user.email,
    mobile: user.mobile,
    phone: user.phone,
    address: user.address,
    gender: user.gender,
    dateOfBirth: user.dateOfBirth,
    location: user.location,
    alternateMobile: user.alternateMobile,
    hintName: user.hintName,
    role: user.role ?? DEFAULT_CUSTOMER_ROLE,
    supportTeamCode: user.supportTeamCode,
    supportTeamRole: user.supportTeamRole,
    warehouseTeamCode: user.warehouseTeamCode,
    warehouseTeamRole: user.warehouseTeamRole,
    isActive: user.isActive,
    partnerId: user.partnerId,
    pickupPartnerId: user.pickupPartnerId,
    deliveryPartnerId: user.deliveryPartnerId,
    partnerName: user.partnerName,
  };
};

export const AuthProvider = ({ children }: AuthProviderProps) => {
  const [currentUser, setCurrentUser] = useState<AuthUser | null>(() => {
    const storedUser = getFromStorage<StoredAuthUser>(
      STORAGE_KEYS.CURRENT_USER,
      null,
    );

    return normalizeStoredUser(storedUser);
  });

  const login = useCallback(
    async (email: string, password: string): Promise<AuthUser> => {
      const loggedInUser = await authService.loginUser(email, password);

      setCurrentUser(loggedInUser);
      setToStorage<AuthUser>(STORAGE_KEYS.CURRENT_USER, loggedInUser);

      return loggedInUser;
    },
    [],
  );

  const register = useCallback(
    async (payload: RegisterPayload): Promise<AuthUser> => {
      const registeredUser = await authService.registerUser(payload);

      setCurrentUser(registeredUser);
      setToStorage<AuthUser>(STORAGE_KEYS.CURRENT_USER, registeredUser);

      return registeredUser;
    },
    [],
  );

  const logout = useCallback((): void => {
    setCurrentUser(null);
    removeFromStorage(STORAGE_KEYS.CURRENT_USER);
  }, []);

  const updateProfile = useCallback(
    async (payload: UpdateProfilePayload): Promise<AuthUser> => {
      if (!currentUser) {
        throw new Error("You must be logged in to update your profile.");
      }

      const updatedUser = await authService.updateUserProfile(
        currentUser.id,
        payload,
      );

      setCurrentUser(updatedUser);
      setToStorage<AuthUser>(STORAGE_KEYS.CURRENT_USER, updatedUser);

      return updatedUser;
    },
    [currentUser],
  );

  const deleteAccount = useCallback(async (): Promise<void> => {
    if (!currentUser) {
      throw new Error("You must be logged in to delete your account.");
    }

    await authService.deactivateUser(currentUser.id);
    logout();
  }, [currentUser, logout]);

  const value = useMemo<AuthContextValue>(
    () => ({
      currentUser,
      isAuthenticated: Boolean(currentUser),
      login,
      register,
      updateProfile,
      deleteAccount,
      logout,
    }),
    [currentUser, login, register, updateProfile, deleteAccount, logout],
  );

  return (
    <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
  );
};