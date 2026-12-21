import axios from "axios";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "https://api-revest-e1.onrender.com",
  timeout: 60000,
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem("revest.token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status;
    if (status === 401) {
      localStorage.removeItem("revest.token");
      localStorage.removeItem("revest.user");
      if (!window.location.hash.includes("login")) {
        window.location.hash = "#/login";
      }
    }
    return Promise.reject(normalizeError(error));
  }
);

export function normalizeError(error: unknown): Error {
  if (axios.isAxiosError(error)) {
    if (error.code === "ECONNABORTED") {
      return new Error(
        "A API está demorando para responder (cold start do Render). Tente novamente em instantes."
      );
    }
    if (!error.response) {
      return new Error("Não foi possível conectar à API. Verifique sua conexão e tente novamente.");
    }
    const data = error.response.data;
    const message =
      data?.message || data?.mensagem || (typeof data === "string" ? data : null);
    switch (error.response.status) {
      case 400:
        return new Error(message || "Requisição inválida. Revise os dados enviados.");
      case 401:
        return new Error(message || "Sessão expirada ou credenciais inválidas.");
      case 403:
        return new Error(message || "Você não tem permissão para esta ação.");
      case 404:
        return new Error(message || "Registro não encontrado.");
      case 500:
        return new Error(message || "Erro interno do servidor. Tente novamente mais tarde.");
      default:
        return new Error(message || `Erro inesperado (${error.response.status}).`);
    }
  }
  return error instanceof Error ? error : new Error("Erro desconhecido.");
}

export default api;
