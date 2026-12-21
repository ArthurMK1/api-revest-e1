import type {
  CatalogItem,
  PartialRoupaPayload,
  ProductEntityType,
  RoupaFilters,
  RoupaPayload,
} from "../types";
import { apiRequest, normalizeRoupa } from "./apiClient";

export const ENTITY_LABELS: Record<ProductEntityType, string> = {
  roupas: "Roupas",
  calcados: "Calçados",
  bolsas: "Bolsas",
};

export const ALL_ENTITY_TYPES: ProductEntityType[] = [
  "roupas",
  "calcados",
  "bolsas",
];

function buildFilterQuery(filters: RoupaFilters): string {
  const params = new URLSearchParams();
  if (filters.nome?.trim()) params.set("nome", filters.nome.trim());
  if (filters.categoria?.trim())
    params.set("categoria", filters.categoria.trim());
  if (filters.cor?.trim()) params.set("cor", filters.cor.trim());
  if (filters.tamanho?.trim()) params.set("tamanho", filters.tamanho.trim());
  if (filters.preco?.trim()) params.set("preco", filters.preco.trim());
  return params.toString();
}

function attachEntity(
  raw: Record<string, unknown>,
  entityType: ProductEntityType
): CatalogItem {
  return {
    ...normalizeRoupa(raw),
    entityType,
  };
}

export function isValidEntityType(value: string | undefined): value is ProductEntityType {
  return value === "roupas" || value === "calcados" || value === "bolsas";
}

export async function listByEntity(
  entityType: ProductEntityType
): Promise<CatalogItem[]> {
  const data = await apiRequest<Array<Record<string, unknown>>>(
    `/${entityType}`,
    { method: "GET", optionalAuth: true, skipUnauthorizedHandler: true }
  );
  return Array.isArray(data)
    ? data.map((item) => attachEntity(item, entityType))
    : [];
}

export async function searchByEntity(
  entityType: ProductEntityType,
  filters: RoupaFilters
): Promise<CatalogItem[]> {
  const query = buildFilterQuery(filters);
  const path = query ? `/${entityType}/busca?${query}` : `/${entityType}`;
  const data = await apiRequest<Array<Record<string, unknown>>>(path, {
    method: "GET",
    optionalAuth: true,
    skipUnauthorizedHandler: true,
  });
  return Array.isArray(data)
    ? data.map((item) => attachEntity(item, entityType))
    : [];
}

export async function getByEntityAndId(
  entityType: ProductEntityType,
  id: string
): Promise<CatalogItem> {
  const data = await apiRequest<Record<string, unknown>>(
    `/${entityType}/${encodeURIComponent(id)}`,
    { method: "GET", optionalAuth: true, skipUnauthorizedHandler: true }
  );
  return attachEntity(data, entityType);
}

export async function createByEntity(
  entityType: ProductEntityType,
  payload: RoupaPayload
): Promise<CatalogItem> {
  const data = await apiRequest<Record<string, unknown>>(`/${entityType}`, {
    method: "POST",
    auth: true,
    body: payload,
  });
  const record =
    (data.roupa as Record<string, unknown> | undefined) ??
    (data.calcado as Record<string, unknown> | undefined) ??
    (data.bolsa as Record<string, unknown> | undefined) ??
    data;
  return attachEntity(record, entityType);
}

export async function updateByEntity(
  entityType: ProductEntityType,
  id: string,
  payload: RoupaPayload
): Promise<CatalogItem> {
  const data = await apiRequest<Record<string, unknown>>(
    `/${entityType}/${encodeURIComponent(id)}`,
    {
      method: "PUT",
      auth: true,
      body: payload,
    }
  );
  const record =
    (data.roupa as Record<string, unknown> | undefined) ??
    (data.calcado as Record<string, unknown> | undefined) ??
    (data.bolsa as Record<string, unknown> | undefined) ??
    data;
  return attachEntity(record, entityType);
}

export async function patchByEntity(
  entityType: ProductEntityType,
  id: string,
  payload: PartialRoupaPayload
): Promise<CatalogItem> {
  const data = await apiRequest<Record<string, unknown>>(
    `/${entityType}/${encodeURIComponent(id)}`,
    {
      method: "PATCH",
      auth: true,
      body: payload,
    }
  );
  const record =
    (data.roupa as Record<string, unknown> | undefined) ??
    (data.calcado as Record<string, unknown> | undefined) ??
    (data.bolsa as Record<string, unknown> | undefined) ??
    data;
  return attachEntity(record, entityType);
}

export async function deleteByEntity(
  entityType: ProductEntityType,
  id: string
): Promise<void> {
  await apiRequest(`/${entityType}/${encodeURIComponent(id)}`, {
    method: "DELETE",
    auth: true,
  });
}

export async function listAllCatalog(): Promise<CatalogItem[]> {
  const results = await Promise.allSettled(
    ALL_ENTITY_TYPES.map((type) => listByEntity(type))
  );

  const items: CatalogItem[] = [];
  let firstError: unknown = null;
  let succeededCount = 0;

  for (const res of results) {
    if (res.status === "fulfilled") {
      succeededCount += 1;
      items.push(...res.value);
    } else if (!firstError) {
      firstError = res.reason;
    }
  }

  if (succeededCount === 0 && firstError) {
    throw firstError;
  }

  return items;
}

export async function searchAllCatalog(
  filters: RoupaFilters
): Promise<CatalogItem[]> {
  const results = await Promise.allSettled(
    ALL_ENTITY_TYPES.map((type) => searchByEntity(type, filters))
  );

  const items: CatalogItem[] = [];
  let firstError: unknown = null;
  let succeededCount = 0;

  for (const res of results) {
    if (res.status === "fulfilled") {
      succeededCount += 1;
      items.push(...res.value);
    } else if (!firstError) {
      firstError = res.reason;
    }
  }

  if (succeededCount === 0 && firstError) {
    throw firstError;
  }

  return items;
}
