import { describe, expect, it, vi, beforeEach } from "vitest";
import {
  ApiError,
  apiRequest,
  normalizeRoupa,
  setAuthToken,
  setUnauthorizedHandler,
} from "../services/apiClient";
import { PLACEHOLDER_GARMENT_IMAGE } from "../utils/format";

describe("apiClient", () => {
  beforeEach(() => {
    setAuthToken(null);
    setUnauthorizedHandler(null);
    vi.restoreAllMocks();
  });

  it("normaliza documentos do PostgreSQL (id) e MongoDB (_id)", () => {
    const pgItem = normalizeRoupa({
      id: "pg-1",
      name: "Sobretudo de Lã",
      category: "Alfaiataria",
      size: "M",
      color: "Areia",
      price: "3890",
      cover: "https://cdn.revest.com/sobretudo.jpg",
    });

    const mongoItem = normalizeRoupa({
      _id: "mongo-2",
      name: "Calça de Linho",
      category: "Essenciais",
      size: "38",
      color: "Cru",
      price: 1250,
      cover: "https://placehold.co/300x450?text=No+Cover",
    });

    expect(pgItem.id).toBe("pg-1");
    expect(pgItem.price).toBe(3890);
    expect(pgItem.cover).toBe("https://cdn.revest.com/sobretudo.jpg");

    expect(mongoItem.id).toBe("mongo-2");
    expect(mongoItem.cover).toBe(PLACEHOLDER_GARMENT_IMAGE);
  });

  it("bloqueia esquemas de URL inseguros na capa", () => {
    const item = normalizeRoupa({
      id: "unsafe-1",
      name: "Peça",
      category: "Essenciais",
      size: "P",
      color: "Preto",
      price: 100,
      cover: "javascript:alert(1)",
    });
    expect(item.cover).toBe(PLACEHOLDER_GARMENT_IMAGE);
  });

  it("anexa header Authorization Bearer quando auth=true", async () => {
    setAuthToken("jwt-token-123");
    const fetchSpy = vi.spyOn(globalThis, "fetch").mockResolvedValue(
      new Response(JSON.stringify({ ok: true }), {
        status: 200,
        headers: { "Content-Type": "application/json" },
      })
    );

    await apiRequest("/roupas", { method: "POST", auth: true, body: { a: 1 } });

    const [, init] = fetchSpy.mock.calls[0];
    const headers = init?.headers as Headers;
    expect(headers.get("Authorization")).toBe("Bearer jwt-token-123");
    expect(headers.get("Content-Type")).toBe("application/json");
  });

  it("aciona unauthorizedHandler em 401 de rota autenticada", async () => {
    const onUnauthorized = vi.fn();
    setUnauthorizedHandler(onUnauthorized);
    setAuthToken("expired-token");

    vi.spyOn(globalThis, "fetch").mockResolvedValue(
      new Response(JSON.stringify({ message: "Token expirado." }), {
        status: 401,
        headers: { "Content-Type": "application/json" },
      })
    );

    await expect(
      apiRequest("/roupas", { method: "POST", auth: true, body: {} })
    ).rejects.toBeInstanceOf(ApiError);
    expect(onUnauthorized).toHaveBeenCalledTimes(1);
  });

  it("não aciona unauthorizedHandler quando skipUnauthorizedHandler=true", async () => {
    const onUnauthorized = vi.fn();
    setUnauthorizedHandler(onUnauthorized);

    vi.spyOn(globalThis, "fetch").mockResolvedValue(
      new Response(JSON.stringify({ message: "Email ou senha inválidos." }), {
        status: 401,
        headers: { "Content-Type": "application/json" },
      })
    );

    await expect(
      apiRequest("/login", {
        method: "POST",
        body: { email: "a@b.com", password: "123" },
        skipUnauthorizedHandler: true,
      })
    ).rejects.toThrow("Email ou senha inválidos.");
    expect(onUnauthorized).not.toHaveBeenCalled();
  });
});
