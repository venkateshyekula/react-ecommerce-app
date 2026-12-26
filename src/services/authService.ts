import { apiClient } from "./apiClient";
import type {
  AuthUser,
  RegisterPayload,
  UpdateProfilePayload,
  User,
  UserRole,
} from "../types/auth";

const USERS_ENDPOINT = "/users";
const DEFAULT_CUSTOMER_ROLE: UserRole = "CUSTOMER";

const normalizeRole = (role?: UserRole): UserRole => {
  return role ?? DEFAULT_CUSTOMER_ROLE;
};

const removePassword = (user: User): AuthUser => {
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
    role: normalizeRole(user.role),
    supportTeamCode: user.supportTeamCode,
    supportTeamRole: user.supportTeamRole,
    warehouseTeamCode: user.warehouseTeamCode,
    warehouseTeamRole: user.warehouseTeamRole,
    partnerId: user.partnerId,
    pickupPartnerId: user.pickupPartnerId,
    deliveryPartnerId: user.deliveryPartnerId,
    partnerName: user.partnerName,
    isActive: user.isActive,
  };
};

export const authService = {
  getUsers: async (): Promise<User[]> => {
    return apiClient.get<User[]>(USERS_ENDPOINT);
  },

  getUserByEmail: async (email: string): Promise<User | null> => {
    const users = await apiClient.get<User[]>(
      `${USERS_ENDPOINT}?email=${encodeURIComponent(
        email.trim().toLowerCase(),
      )}`,
    );

    return users.length > 0 ? users[0] : null;
  },

  registerUser: async (payload: RegisterPayload): Promise<AuthUser> => {
    const normalizedEmail = payload.email.trim().toLowerCase();
    const existingUser = await authService.getUserByEmail(normalizedEmail);

    if (existingUser) {
      throw new Error("Email is already registered.");
    }

    const newUser: User = {
      id: `user-${Date.now()}`,
      name: payload.name.trim(),
      email: normalizedEmail,
      password: payload.password,
      mobile: payload.mobile.trim(),
      address: payload.address.trim(),
      role: "CUSTOMER",
      isActive: true,
    };

    const createdUser = await apiClient.post<User, User>(
      USERS_ENDPOINT,
      newUser,
    );

    return removePassword(createdUser);
  },

  loginUser: async (
    email: string,
    password: string,
  ): Promise<AuthUser> => {
    const user = await authService.getUserByEmail(email);

    if (!user || user.password !== password) {
      throw new Error("Invalid email or password.");
    }

    if (user.isActive === false) {
      throw new Error("This account is inactive. Please contact support.");
    }

    return removePassword(user);
  },

  updateUserProfile: async (
    userId: string,
    payload: UpdateProfilePayload,
  ): Promise<AuthUser> => {
    const normalizedEmail = payload.email?.trim().toLowerCase();
    if (normalizedEmail) {
      const existingUser = await authService.getUserByEmail(normalizedEmail);
      if (existingUser && existingUser.id !== userId) {
        throw new Error("This email address is already registered to another account.");
      }
    }

    const patchBody: Partial<User> = {
      name: payload.name.trim(),
      ...(normalizedEmail ? { email: normalizedEmail } : {}),
      mobile: payload.mobile?.trim() || undefined,
      gender: payload.gender,
      dateOfBirth: payload.dateOfBirth?.trim() || undefined,
      location: payload.location?.trim() || undefined,
      alternateMobile: payload.alternateMobile?.trim() || undefined,
      hintName: payload.hintName?.trim() || undefined,
      address: payload.address?.trim() || undefined,
      updatedAt: new Date().toISOString(),
    };

    const updatedUser = await apiClient.patch<User, Partial<User>>(
      `${USERS_ENDPOINT}/${encodeURIComponent(userId)}`,
      patchBody,
    );

    return removePassword(updatedUser);
  },

  deactivateUser: async (userId: string): Promise<void> => {
    await apiClient.patch<User, Partial<User>>(
      `${USERS_ENDPOINT}/${encodeURIComponent(userId)}`,
      {
        isActive: false,
        updatedAt: new Date().toISOString(),
      },
    );
  },
};