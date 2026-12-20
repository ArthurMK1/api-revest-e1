import { useCallback, useEffect, useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import type { CatalogItem, ProductEntityType, SortOption } from "../types";
import {
  ENTITY_LABELS,
  isValidEntityType,
  listAllCatalog,
  searchAllCatalog,
} from "../services/catalogService";
import { normalizeText } from "../utils/format";
import { sortSizes } from "../utils/editorial";
import { FilterBar } from "../components/product/FilterBar";
import { ProductGrid } from "../components/product/ProductGrid";
import { ProductSkeleton } from "../components/product/ProductSkeleton";

export function CatalogPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [allCatalog, setAllCatalog] = useState<CatalogItem[]>([]);
  const [searchResults, setSearchResults] = useState<CatalogItem[] | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const rawTipo = searchParams.get("tipo") ?? "";
  const selectedType: ProductEntityType | "" = isValidEntityType(rawTipo)
    ? rawTipo
    : "";
  const selectedCategory = searchParams.get("categoria") ?? "";
  const selectedSize = searchParams.get("tamanho") ?? "";
  const selectedColor = searchParams.get("cor") ?? "";
  const searchQuery = searchParams.get("q") ?? "";
  const sortBy = (searchParams.get("ordenar") as SortOption) || "featured";

  const fetchAll = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await listAllCatalog();
      setAllCatalog(data);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Não foi possível carregar o catálogo."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void fetchAll();
  }, [fetchAll]);

  useEffect(() => {
    const trimmed = searchQuery.trim();
    if (!trimmed) {
      setSearchResults(null);
      return;
    }

    let cancelled = false;
    searchAllCatalog({ nome: trimmed })
      .then((data) => {
        if (!cancelled) setSearchResults(data);
      })
      .catch(() => {
        if (!cancelled) setSearchResults(null);
      });

    return () => {
      cancelled = true;
    };
  }, [searchQuery]);

  const scopedCatalog = useMemo(() => {
    if (!selectedType) return allCatalog;
    return allCatalog.filter((item) => item.entityType === selectedType);
  }, [allCatalog, selectedType]);

  // Opções dinâmicas de filtro populadas pelos dados reais da API
  const filterOptions = useMemo(() => {
    const categories = new Set<string>();
    const sizes = new Set<string>();
    const colors = new Set<string>();

    for (const item of scopedCatalog) {
      if (item.category.trim()) categories.add(item.category.trim());
      if (item.size.trim()) sizes.add(item.size.trim().toUpperCase());
      if (item.color.trim()) colors.add(item.color.trim());
    }

    return {
      categories: Array.from(categories).sort((a, b) =>
        a.localeCompare(b, "pt-BR")
      ),
      sizes: sortSizes(Array.from(sizes)),
      colors: Array.from(colors).sort((a, b) => a.localeCompare(b, "pt-BR")),
    };
  }, [scopedCatalog]);

  const filteredProducts = useMemo(() => {
    const base = searchQuery.trim()
      ? searchResults ??
        allCatalog.filter((item) =>
          normalizeText(item.name).includes(normalizeText(searchQuery))
        )
      : allCatalog;

    const targetCategory = normalizeText(selectedCategory);
    const targetSize = normalizeText(selectedSize);
    const targetColor = normalizeText(selectedColor);

    const filtered = base.filter((item) => {
      if (selectedType && item.entityType !== selectedType) return false;
      if (targetCategory && normalizeText(item.category) !== targetCategory) {
        return false;
      }
      if (targetSize && normalizeText(item.size) !== targetSize) {
        return false;
      }
      if (targetColor && normalizeText(item.color) !== targetColor) {
        return false;
      }
      return true;
    });

    const sorted = [...filtered];
    if (sortBy === "price_asc") {
      sorted.sort((a, b) => a.price - b.price);
    } else if (sortBy === "price_desc") {
      sorted.sort((a, b) => b.price - a.price);
    } else if (sortBy === "name_asc") {
      sorted.sort((a, b) => a.name.localeCompare(b.name, "pt-BR"));
    }

    return sorted;
  }, [
    allCatalog,
    searchResults,
    searchQuery,
    selectedType,
    selectedCategory,
    selectedSize,
    selectedColor,
    sortBy,
  ]);

  const updateParam = (key: string, value: string) => {
    const next = new URLSearchParams(searchParams);
    if (value) {
      next.set(key, value);
    } else {
      next.delete(key);
    }
    if (key === "tipo") {
      next.delete("categoria");
      next.delete("tamanho");
    }
    setSearchParams(next, { replace: true });
  };

  const clearAll = () => {
    setSearchParams({}, { replace: true });
  };

  const headingTitle = selectedCategory
    ? selectedCategory
    : selectedType
      ? ENTITY_LABELS[selectedType]
      : searchQuery
        ? "Resultados da Busca"
        : "Coleção";

  return (
    <div className="revest-fade-in mx-auto max-w-[1440px] px-5 pt-10 md:px-10 md:pt-14">
      <div className="mb-8 flex flex-col gap-2 md:mb-10">
        <span className="text-[10px] uppercase tracking-[0.2em] text-[#8C867E]">
          Revest · Acervo Completo
        </span>
        <h1 className="editorial-heading text-[28px] text-[#1C1B1A] md:text-[36px]">
          {headingTitle}
        </h1>
      </div>

      <FilterBar
        categories={filterOptions.categories}
        sizes={filterOptions.sizes}
        colors={filterOptions.colors}
        selectedType={selectedType}
        selectedCategory={selectedCategory}
        selectedSize={selectedSize}
        selectedColor={selectedColor}
        sortBy={sortBy}
        searchQuery={searchQuery}
        totalCount={filteredProducts.length}
        onTypeChange={(v) => updateParam("tipo", v)}
        onCategoryChange={(v) => updateParam("categoria", v)}
        onSizeChange={(v) => updateParam("tamanho", v)}
        onColorChange={(v) => updateParam("cor", v)}
        onSortChange={(v) =>
          updateParam("ordenar", v === "featured" ? "" : v)
        }
        onClearAll={clearAll}
      />

      <div className="mt-10 md:mt-14">
        {loading && <ProductSkeleton count={6} />}

        {!loading && error && (
          <div className="border border-[#8C867E]/30 bg-[#D8CFC2]/15 px-6 py-20 text-center">
            <p className="font-editorial text-2xl font-light text-[#1C1B1A]">
              Não foi possível acessar o catálogo.
            </p>
            <p className="mx-auto mt-2 max-w-md text-xs text-[#8C867E]">
              {error}
            </p>
            <button
              type="button"
              onClick={() => void fetchAll()}
              className="mt-8 border border-[#1C1B1A] px-8 py-3 text-[11px] uppercase tracking-[0.16em] text-[#1C1B1A] transition-colors hover:bg-[#1C1B1A] hover:text-[#F5F2EC]"
            >
              Tentar novamente
            </button>
          </div>
        )}

        {!loading && !error && allCatalog.length === 0 && (
          <div className="border border-[#8C867E]/30 bg-[#D8CFC2]/15 px-6 py-20 text-center">
            <p className="font-editorial text-2xl font-light text-[#1C1B1A]">
              Nenhuma peça publicada no catálogo.
            </p>
            <p className="mx-auto mt-2 max-w-md text-xs text-[#8C867E]">
              Assim que novas peças forem cadastradas na API, elas aparecerão
              automaticamente nesta vitrine.
            </p>
            <Link
              to="/conta?aba=atelie"
              className="mt-8 inline-block border border-[#1C1B1A] px-8 py-3 text-[11px] uppercase tracking-[0.16em] text-[#1C1B1A] transition-colors hover:bg-[#1C1B1A] hover:text-[#F5F2EC]"
            >
              Ir para o Ateliê
            </Link>
          </div>
        )}

        {!loading &&
          !error &&
          allCatalog.length > 0 &&
          filteredProducts.length === 0 && (
            <div className="border border-[#8C867E]/30 bg-[#D8CFC2]/15 px-6 py-20 text-center">
              <p className="font-editorial text-2xl font-light text-[#1C1B1A]">
                Nenhuma peça corresponde aos filtros selecionados.
              </p>
              <button
                type="button"
                onClick={clearAll}
                className="mt-7 border border-[#1C1B1A] px-8 py-3 text-[11px] uppercase tracking-[0.16em] text-[#1C1B1A] transition-colors hover:bg-[#1C1B1A] hover:text-[#F5F2EC]"
              >
                Limpar filtros
              </button>
            </div>
          )}

        {!loading && !error && filteredProducts.length > 0 && (
          <ProductGrid products={filteredProducts} allProducts={allCatalog} />
        )}
      </div>
    </div>
  );
}
