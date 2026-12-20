import type {
  PartialRoupaPayload,
  Roupa,
  RoupaFilters,
  RoupaPayload,
} from "../types";
import { apiRequest, normalizeRoupa } from "./apiClient";

interface RoupaMutationResponse {
  mensagem?: string;
  roupa: Record<string, unknown>;
}

interface MessageResponse {
  mensagem?: string;
}

export async function listRoupas(): Promise<Roupa[]> {
  const data = await apiRequest<Array<Record<string, unknown>>>("/roupas", {
    method: "GET",
    optionalAuth: true,
    skipUnauthorizedHandler: true,
  });
  return Array.isArray(data) ? data.map(normalizeRoupa) : [];
}

export async function searchRoupas(filters: RoupaFilters): Promise<Roupa[]> {
  const params = new URLSearchParams();
  if (filters.nome?.trim()) params.set("nome", filters.nome.trim());
  if (filters.categoria?.trim())
    params.set("categoria", filters.categoria.trim());
  if (filters.cor?.trim()) params.set("cor", filters.cor.trim());
  if (filters.tamanho?.trim()) params.set("tamanho", filters.tamanho.trim());
  if (filters.preco?.trim()) params.set("preco", filters.preco.trim());

  const query = params.toString();
  const path = query ? `/roupas/busca?${query}` : "/roupas";
  const data = await apiRequest<Array<Record<string, unknown>>>(path, {
    method: "GET",
    optionalAuth: true,
    skipUnauthorizedHandler: true,
  });
  return Array.isArray(data) ? data.map(normalizeRoupa) : [];
}

export async function getRoupaById(id: string): Promise<Roupa> {
  const data = await apiRequest<Record<string, unknown>>(
    `/roupas/${encodeURIComponent(id)}`,
    { method: "GET", optionalAuth: true, skipUnauthorizedHandler: true }
  );
  return normalizeRoupa(data);
}

export async function createRoupa(payload: RoupaPayload): Promise<Roupa> {
  const data = await apiRequest<RoupaMutationResponse>("/roupas", {
    method: "POST",
    auth: true,
    body: payload,
  });
  return normalizeRoupa(data.roupa ?? (data as unknown as Record<string, unknown>));
}

export async function updateRoupa(
  id: string,
  payload: RoupaPayload
): Promise<Roupa> {
  const data = await apiRequest<RoupaMutationResponse>(
    `/roupas/${encodeURIComponent(id)}`,
    {
      method: "PUT",
      auth: true,
      body: payload,
    }
  );
  return normalizeRoupa(data.roupa ?? (data as unknown as Record<string, unknown>));
}

export async function patchRoupa(
  id: string,
  payload: PartialRoupaPayload
): Promise<Roupa> {
  const data = await apiRequest<RoupaMutationResponse>(
    `/roupas/${encodeURIComponent(id)}`,
    {
      method: "PATCH",
      auth: true,
      body: payload,
    }
  );
  return normalizeRoupa(data.roupa ?? (data as unknown as Record<string, unknown>));
}

export async function deleteRoupa(id: string): Promise<void> {
  await apiRequest<MessageResponse>(`/roupas/${encodeURIComponent(id)}`, {
    method: "DELETE",
    auth: true,
  });
}
