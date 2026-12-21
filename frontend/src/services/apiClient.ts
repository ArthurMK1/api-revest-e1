import type { Roupa } from "../types";
import { resolveCoverImage } from "../utils/format";

export const API_BASE_URL = (
  import.meta.env.VITE_API_URL || (import.meta.env.DEV ? "http://localhost:3000" : "")
).replace(/\/+$/, "");

export interface FieldValidationError {
  campo: string;
  mensagem: string;
}

export class ApiError extends Error {
  status: number;
  errors?: FieldValidationError[];

  constructor(
    status: number,
    message: string,
    errors?: FieldValidationError[]
  ) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.errors = errors;
  }
}

let currentToken: string | null = null;
let unauthorizedHandler: (() => void) | null = null;

export function setAuthToken(token: string | null): void {
  currentToken = token;
}

export function getAuthToken(): string | null {
  return currentToken;
}

export function setUnauthorizedHandler(handler: (() => void) | null): void {
  unauthorizedHandler = handler;
}

interface RawRoupa {
  id?: string | number;
  _id?: string | number;
  name?: string;
  category?: string;
  size?: string;
  color?: string;
  price?: number | string;
  cover?: string | null;
}

export function normalizeRoupa(raw: RawRoupa): Roupa {
  const rawId = raw.id ?? raw._id ?? "";
  const numericPrice =
    typeof raw.price === "number" ? raw.price : Number(raw.price ?? 0);

  return {
    id: String(rawId),
    name: String(raw.name ?? "Peça sem título"),
    category: String(raw.category ?? "Essenciais"),
    size: String(raw.size ?? "U"),
    color: String(raw.color ?? "Natural"),
    price: Number.isFinite(numericPrice) ? numericPrice : 0,
    cover: resolveCoverImage(raw.cover),
  };
}

export interface RequestOptions extends Omit<RequestInit, "body"> {
  body?: unknown;
  auth?: boolean;
  optionalAuth?: boolean;
  skipUnauthorizedHandler?: boolean;
}

export async function apiRequest<T>(
  path: string,
  options: RequestOptions = {}
): Promise<T> {
  const {
    body,
    auth = false,
    optionalAuth = false,
    skipUnauthorizedHandler = false,
    headers: customHeaders,
    ...rest
  } = options;

  const headers = new Headers(customHeaders);
  if (body !== undefined && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }
  if ((auth || optionalAuth) && currentToken) {
    headers.set("Authorization", `Bearer ${currentToken}`);
  }

  let response: Response;
  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      ...rest,
      headers,
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new ApiError(
      0,
      "Não foi possível conectar ao servidor Revest. Verifique se a API está em execução."
    );
  }

  const contentType = response.headers.get("content-type") ?? "";
  let data: Record<string, unknown> | unknown = null;

  if (contentType.includes("application/json")) {
    try {
      data = await response.json();
    } catch {
      data = null;
    }
  } else {
    const text = await response.text();
    data = text ? { message: text } : null;
  }

  if (!response.ok) {
    if (
      response.status === 401 &&
      !skipUnauthorizedHandler &&
      unauthorizedHandler
    ) {
      unauthorizedHandler();
    }

    const payload =
      typeof data === "object" && data !== null
        ? (data as {
            message?: string;
            mensagem?: string;
            erros?: FieldValidationError[];
            error?: FieldValidationError[];
          })
        : null;

    const message =
      payload?.mensagem ||
      payload?.message ||
      `Erro na requisição (HTTP ${response.status}).`;

    const errors = payload?.erros ?? payload?.error;
    throw new ApiError(response.status, message, errors);
  }

  return data as T;
}
