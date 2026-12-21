import api, { normalizeError } from "./api";

export interface Roupa {
  _id?: string;
  id?: string;
  name: string;
  category: string;
  color: string;
  size: string;
  price: number;
  cover?: string | null;
}

export interface RoupaInput {
  name: string;
  category: string;
  color: string;
  size: string;
  price: number;
  cover?: string;
}

export interface FiltrosRoupa {
  nome?: string;
  categoria?: string;
  cor?: string;
  tamanho?: string;
  preco?: string;
}

const BASE = "/roupas";

export function idOf(r: Roupa): string {
  return r._id || r.id || "";
}

export async function listarRoupas(): Promise<Roupa[]> {
  try {
    const { data } = await api.get<Roupa[]>(BASE);
    return Array.isArray(data) ? data : [];
  } catch (error) {
    throw normalizeError(error);
  }
}

export async function buscarRoupas(filtros: FiltrosRoupa): Promise<Roupa[]> {
  try {
    const params: Record<string, string> = {};
    for (const [key, value] of Object.entries(filtros)) {
      if (value !== undefined && value !== null && String(value).trim() !== "") {
        params[key] = String(value).trim();
      }
    }
    const { data } = await api.get<Roupa[]>(`${BASE}/busca`, { params });
    return Array.isArray(data) ? data : [];
  } catch (error) {
    throw normalizeError(error);
  }
}

export async function buscarRoupaPorId(id: string): Promise<Roupa> {
  try {
    const { data } = await api.get<Roupa>(`${BASE}/${id}`);
    return data;
  } catch (error) {
    throw normalizeError(error);
  }
}

export async function cadastrarRoupa(input: RoupaInput): Promise<Roupa> {
  try {
    const { data } = await api.post<{ roupa: Roupa }>(BASE, input);
    return data.roupa;
  } catch (error) {
    throw normalizeError(error);
  }
}

export async function atualizarRoupa(id: string, input: Partial<RoupaInput>): Promise<Roupa> {
  try {
    const { data } = await api.patch<{ roupa: Roupa }>(`${BASE}/${id}`, input);
    return data.roupa;
  } catch (error) {
    throw normalizeError(error);
  }
}

export async function deletarRoupa(id: string): Promise<void> {
  try {
    await api.delete(`${BASE}/${id}`);
  } catch (error) {
    throw normalizeError(error);
  }
}
