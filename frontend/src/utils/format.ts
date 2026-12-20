export const PLACEHOLDER_GARMENT_IMAGE = "/images/placeholder-garment.jpg";

export function formatBRL(value: number): string {
  return new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL",
    minimumFractionDigits: value % 1 === 0 ? 0 : 2,
    maximumFractionDigits: 2,
  }).format(value);
}

export function normalizeText(value: string): string {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .trim()
    .toLowerCase();
}

export function isSafeImageUrl(url: string | undefined | null): boolean {
  if (!url) return false;
  const trimmed = url.trim();
  if (!trimmed) return false;
  if (trimmed.startsWith("/")) return true;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === "https:" || parsed.protocol === "http:";
  } catch {
    return false;
  }
}

export function resolveCoverImage(cover: string | undefined | null): string {
  if (!cover) return PLACEHOLDER_GARMENT_IMAGE;
  const trimmed = cover.trim();
  if (!trimmed || trimmed.includes("placehold.co")) {
    return PLACEHOLDER_GARMENT_IMAGE;
  }
  return isSafeImageUrl(trimmed) ? trimmed : PLACEHOLDER_GARMENT_IMAGE;
}
