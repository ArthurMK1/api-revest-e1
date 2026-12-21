import type { AuthSession, User } from "../types";
import { apiRequest } from "./apiClient";

export interface LoginPayload {
  email: string;
  password: string;
}

export interface RegisterPayload {
  name: string;
  email: string;
  password: string;
}

interface LoginResponse {
  message?: string;
  token: string;
  user: User;
}

interface RegisterResponse {
  message?: string;
  user: User;
}

export async function loginRequest(payload: LoginPayload): Promise<AuthSession> {
  const data = await apiRequest<LoginResponse>("/login", {
    method: "POST",
    body: payload,
    skipUnauthorizedHandler: true,
  });
  return {
    token: data.token,
    user: data.user,
  };
}

export async function registerRequest(
  payload: RegisterPayload
): Promise<User> {
  const data = await apiRequest<RegisterResponse>("/register", {
    method: "POST",
    body: payload,
    skipUnauthorizedHandler: true,
  });
  return data.user;
}
