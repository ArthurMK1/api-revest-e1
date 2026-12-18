import api, { normalizeError } from "./api";

export interface User {
  id: string;
  name: string;
  email: string;
}

export interface AuthResponse {
  token: string;
  user: User;
}

const TOKEN_KEY = "revest.token";
const USER_KEY = "revest.user";

export function getToken(): string | null {
  return localStorage.getItem(TOKEN_KEY);
}

export function getUser(): User | null {
  try {
    const raw = localStorage.getItem(USER_KEY);
    return raw ? (JSON.parse(raw) as User) : null;
  } catch {
    return null;
  }
}

export function isAuthenticated(): boolean {
  return Boolean(getToken());
}

export function logout(): void {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(USER_KEY);
}

export async function login(email: string, password: string): Promise<AuthResponse> {
  try {
    const { data } = await api.post<AuthResponse>("/login", { email, password });
    if (!data?.token) {
      throw new Error("Resposta inesperada do servidor durante o login.");
    }
    localStorage.setItem(TOKEN_KEY, data.token);
    localStorage.setItem(USER_KEY, JSON.stringify(data.user));
    return data;
  } catch (error) {
    throw normalizeError(error);
  }
}

export async function register(name: string, email: string, password: string): Promise<User> {
  try {
    const { data } = await api.post<{ user: User }>("/register", { name, email, password });
    return data.user;
  } catch (error) {
    throw normalizeError(error);
  }
}
