import { useCallback, useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import type { CatalogItem, ProductEntityType } from "../types";
import { listAllCatalog } from "../services/catalogService";
import { ProductGrid } from "../components/product/ProductGrid";
import { ProductSkeleton } from "../components/product/ProductSkeleton";
import { Monogram } from "../components/brand/Monogram";

type HomeTab = "todos" | ProductEntityType;

const GALLERY_TABS: Array<{ id: HomeTab; label: string }> = [
  { id: "todos", label: "Todos" },
  { id: "roupas", label: "Roupas" },
  { id: "calcados", label: "Calçados" },
  { id: "bolsas", label: "Bolsas" },
];

export function HomePage() {
  const [products, setProducts] = useState<CatalogItem[]>([]);
  const [activeTab, setActiveTab] = useState<HomeTab>("todos");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadCatalog = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await listAllCatalog();
      setProducts(data);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Não foi possível carregar as peças do catálogo."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadCatalog();
  }, [loadCatalog]);

  const displayedProducts = useMemo(() => {
    const filtered =
      activeTab === "todos"
        ? products
        : products.filter((item) => item.entityType === activeTab);
    return filtered.slice(0, 9);
  }, [products, activeTab]);

  return (
    <div>
      {/* Hero Campaign Full-Bleed — sem kickers, sem caixa dividida, fotografia protagonista */}
      <section className="relative h-[86vh] min-h-[560px] max-h-[860px] w-full overflow-hidden bg-[#D8CFC2]">
        <img
          src="/images/hero-editorial.jpg"
          alt="Campanha editorial Revest"
          className="h-full w-full object-cover object-[center_22%]"
        />

        {/* Scrim sutil superior para legibilidade do header translúcido e inferior para título */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-32 bg-gradient-to-b from-[#1C1B1A]/38 to-transparent"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-64 bg-gradient-to-t from-[#1C1B1A]/58 via-[#1C1B1A]/20 to-transparent"
        />

        <div className="absolute inset-x-0 bottom-0 mx-auto flex max-w-[1440px] flex-col items-start justify-end px-6 pb-12 md:flex-row md:items-end md:justify-between md:px-12 md:pb-16">
          <h1 className="editorial-display max-w-xl text-[38px] text-[#F5F2EC] sm:text-[46px] lg:text-[58px]">
            Atemporalidade na{" "}
            <em className="font-normal italic">matéria</em> e na forma.
          </h1>

          <Link
            to="/colecao"
            className="mt-7 inline-block border border-[#F5F2EC]/80 bg-transparent px-9 py-3.5 text-[10.5px] font-normal uppercase tracking-[0.2em] text-[#F5F2EC] transition-colors duration-300 hover:bg-[#F5F2EC] hover:text-[#1C1B1A] md:mt-0"
          >
            Ver coleção
          </Link>
        </div>
      </section>

      {/* Galeria Principal com abas de linha inline */}
      <section className="mx-auto max-w-[1440px] px-6 pt-20 md:px-12 md:pt-28">
        <div className="mb-12 flex flex-col gap-5 border-b border-[#1C1B1A]/12 pb-5 md:flex-row md:items-baseline md:justify-between">
          <div className="flex flex-wrap items-baseline gap-x-8 gap-y-3">
            <h2 className="editorial-heading text-[22px] text-[#1C1B1A] md:text-[26px]">
              Coleção
            </h2>

            <div
              role="tablist"
              aria-label="Filtrar galeria por linha"
              className="flex flex-wrap items-center gap-x-6 gap-y-2"
            >
              {GALLERY_TABS.map((tab) => {
                const isActive = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => setActiveTab(tab.id)}
                    className={`border-b pb-1 text-[10.5px] uppercase tracking-[0.16em] transition-colors ${
                      isActive
                        ? "border-[#4A3B32] text-[#1C1B1A]"
                        : "border-transparent text-[#5E5851] hover:text-[#1C1B1A]"
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>
          </div>

          <Link
            to={
              activeTab === "todos"
                ? "/colecao"
                : `/colecao?tipo=${activeTab}`
            }
            className="editorial-link self-start text-[10.5px] uppercase tracking-[0.16em] text-[#1C1B1A] md:self-auto"
          >
            Ver acervo completo
          </Link>
        </div>

        {loading && <ProductSkeleton count={6} />}

        {!loading && error && (
          <div className="border-y border-[#1C1B1A]/15 py-20 text-center">
            <p className="font-editorial text-2xl font-light text-[#1C1B1A]">
              Acervo temporariamente indisponível.
            </p>
            <p className="mx-auto mt-3 max-w-md text-xs leading-relaxed text-[#5E5851]">
              {error}
            </p>
            <button
              type="button"
              onClick={() => void loadCatalog()}
              className="mt-8 border border-[#1C1B1A] px-8 py-3 text-[10.5px] uppercase tracking-[0.18em] text-[#1C1B1A] transition-colors hover:bg-[#1C1B1A] hover:text-[#F5F2EC]"
            >
              Tentar novamente
            </button>
          </div>
        )}

        {!loading && !error && displayedProducts.length === 0 && (
          <div className="border-y border-[#1C1B1A]/15 py-20 text-center">
            <Monogram size={32} className="mx-auto text-[#8C867E]" />
            <p className="font-editorial mt-5 text-2xl font-light text-[#1C1B1A]">
              Nenhuma peça disponível nesta seleção.
            </p>
            <Link
              to="/conta?aba=atelie"
              className="mt-7 inline-block border border-[#1C1B1A] px-8 py-3 text-[10.5px] uppercase tracking-[0.18em] text-[#1C1B1A] transition-colors hover:bg-[#1C1B1A] hover:text-[#F5F2EC]"
            >
              Acessar Ateliê
            </Link>
          </div>
        )}

        {!loading && !error && displayedProducts.length > 0 && (
          <ProductGrid products={displayedProducts} allProducts={products} />
        )}
      </section>

      {/* Díptico Editorial Assimétrico (7 / 5) — ritmo de revista, sem molduras ou números */}
      <section className="mx-auto max-w-[1440px] px-6 pt-24 md:px-12 md:pt-36">
        <div className="grid grid-cols-1 items-start gap-12 md:grid-cols-12 md:gap-10">
          <div className="md:col-span-7">
            <Link to="/sobre" className="group block">
              <div className="aspect-[5/4] w-full overflow-hidden bg-[#ECE7DE]">
                <img
                  src="/images/about-atelier.jpg"
                  alt="Matérias naturais no ateliê Revest"
                  loading="lazy"
                  className="h-full w-full object-cover transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.02]"
                />
              </div>
              <p className="mt-4 text-[12px] font-light tracking-[0.02em] text-[#5E5851]">
                Ateliê — Linho europeu, lã double-face e couro de curtimento
                vegetal.
              </p>
            </Link>
          </div>

          <div className="md:col-span-5 md:pt-24 lg:pl-8">
            <Link to="/colecao?tipo=bolsas" className="group block">
              <div className="aspect-[3/4] w-full overflow-hidden bg-[#ECE7DE]">
                <img
                  src="/images/products/bolsa-tote-couro.jpg"
                  alt="Bolsa estruturada em couro Revest"
                  loading="lazy"
                  className="h-full w-full object-cover transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.02]"
                />
              </div>
            </Link>

            <div className="mt-6">
              <h2 className="editorial-display text-[28px] text-[#1C1B1A] md:text-[34px]">
                Objetos de permanência.
              </h2>
              <div className="mt-5 flex flex-wrap gap-7">
                <Link
                  to="/colecao?tipo=bolsas"
                  className="editorial-link text-[10.5px] uppercase tracking-[0.16em] text-[#4A3B32]"
                >
                  Explorar bolsas
                </Link>
                <Link
                  to="/colecao?tipo=calcados"
                  className="editorial-link text-[10.5px] uppercase tracking-[0.16em] text-[#4A3B32]"
                >
                  Explorar calçados
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
