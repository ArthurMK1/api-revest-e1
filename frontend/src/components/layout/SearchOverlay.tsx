import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Search, X } from "lucide-react";
import type { CatalogItem } from "../../types";
import { searchAllCatalog } from "../../services/catalogService";
import { formatBRL, PLACEHOLDER_GARMENT_IMAGE } from "../../utils/format";

interface SearchOverlayProps {
  isOpen: boolean;
  onClose: () => void;
}

export function SearchOverlay({ isOpen, onClose }: SearchOverlayProps) {
  const navigate = useNavigate();
  const inputRef = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<CatalogItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) {
      setQuery("");
      setResults([]);
      setError(null);
      return;
    }
    const timer = window.setTimeout(() => inputRef.current?.focus(), 60);
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [isOpen, onClose]);

  useEffect(() => {
    if (!isOpen) return;
    const trimmed = query.trim();
    if (trimmed.length < 2) {
      setResults([]);
      setLoading(false);
      setError(null);
      return;
    }

    let cancelled = false;
    setLoading(true);
    setError(null);

    const timer = window.setTimeout(async () => {
      try {
        const data = await searchAllCatalog({ nome: trimmed });
        if (!cancelled) {
          setResults(data.slice(0, 6));
        }
      } catch {
        if (!cancelled) {
          setError("Não foi possível consultar o catálogo agora.");
          setResults([]);
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }, 280);

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [query, isOpen]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = query.trim();
    onClose();
    navigate(
      trimmed ? `/colecao?q=${encodeURIComponent(trimmed)}` : "/colecao"
    );
  };

  return (
    <div
      className="fixed inset-0 z-[65] flex flex-col"
      role="dialog"
      aria-modal="true"
      aria-label="Busca no catálogo"
    >
      <div className="fixed inset-0 bg-[#1C1B1A]/30" onClick={onClose} />

      <div className="revest-slide-down relative z-10 border-b border-[#8C867E]/30 bg-[#F5F2EC]">
        <div className="mx-auto max-w-[1440px] px-5 py-6 md:px-10 md:py-8">
          <form
            onSubmit={handleSubmit}
            className="flex items-center gap-4 border-b border-[#1C1B1A]/40 pb-3"
          >
            <Search
              className="h-4 w-4 shrink-0 text-[#8C867E]"
              strokeWidth={1.25}
            />
            <input
              ref={inputRef}
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Buscar roupas, calçados ou bolsas..."
              className="w-full bg-transparent text-sm text-[#1C1B1A] placeholder:text-[#8C867E] focus:outline-none md:text-base"
            />
            <button
              type="button"
              onClick={onClose}
              aria-label="Fechar busca"
              className="inline-flex h-8 w-8 shrink-0 items-center justify-center text-[#1C1B1A] hover:text-[#4A3B32]"
            >
              <X className="h-4 w-4" strokeWidth={1.25} />
            </button>
          </form>

          {loading && (
            <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-6">
              {[0, 1, 2].map((i) => (
                <div key={i} className="space-y-2">
                  <div className="revest-skeleton aspect-[3/4] w-full" />
                  <div className="revest-skeleton h-3 w-3/4" />
                </div>
              ))}
            </div>
          )}

          {!loading && error && (
            <p className="mt-5 text-xs tracking-[0.04em] text-[#4A3B32]">
              {error}
            </p>
          )}

          {!loading && !error && query.trim().length >= 2 && results.length === 0 && (
            <p className="mt-5 text-xs tracking-[0.04em] text-[#8C867E]">
              Nenhuma peça encontrada para “{query.trim()}”.
            </p>
          )}

          {!loading && results.length > 0 && (
            <div className="mt-6">
              <div className="mb-4 flex items-center justify-between">
                <span className="text-[11px] uppercase tracking-[0.12em] text-[#8C867E]">
                  Sugestões
                </span>
                <button
                  type="button"
                  onClick={handleSubmit}
                  className="text-[11px] uppercase tracking-[0.12em] text-[#4A3B32] underline-offset-4 hover:underline"
                >
                  Ver todos os resultados
                </button>
              </div>
              <div className="grid grid-cols-2 gap-5 sm:grid-cols-3 md:grid-cols-6">
                {results.map((item) => (
                  <button
                    key={`${item.entityType}-${item.id}`}
                    type="button"
                    onClick={() => {
                      onClose();
                      navigate(
                        `/produto/${item.entityType}/${encodeURIComponent(
                          item.id
                        )}`
                      );
                    }}
                    className="group text-left"
                  >
                    <div className="aspect-[3/4] w-full overflow-hidden bg-[#D8CFC2]/30">
                      <img
                        src={item.cover}
                        alt={item.name}
                        loading="lazy"
                        onError={(e) => {
                          e.currentTarget.src = PLACEHOLDER_GARMENT_IMAGE;
                        }}
                        className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                      />
                    </div>
                    <p className="mt-2 truncate text-xs text-[#1C1B1A]">
                      {item.name}
                    </p>
                    <p className="mt-0.5 text-[11px] text-[#8C867E]">
                      {formatBRL(item.price)}
                    </p>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
