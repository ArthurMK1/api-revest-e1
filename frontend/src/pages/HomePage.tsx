import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import type { CatalogItem } from "../types";
import { listAllCatalog } from "../services/catalogService";
import { ProductGrid } from "../components/product/ProductGrid";
import { ProductSkeleton } from "../components/product/ProductSkeleton";
import { Monogram } from "../components/brand/Monogram";

const CATEGORY_GATEWAYS = [
  {
    title: "Roupas",
    subtitle: "Alfaiataria & Malharia",
    to: "/colecao?tipo=roupas",
    image: "/images/prod-roupa-alfaiataria.jpg",
  },
  {
    title: "Calçados",
    subtitle: "Couro & Forma",
    to: "/colecao?tipo=calcados",
    image: "/images/prod-calcado-mocassim.jpg",
  },
  {
    title: "Bolsas",
    subtitle: "Silhuetas Estruturadas",
    to: "/colecao?tipo=bolsas",
    image: "/images/prod-bolsa-tote.jpg",
  },
] as const;

export function HomePage() {
  const [products, setProducts] = useState<CatalogItem[]>([]);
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

  const featuredProducts = products.slice(0, 6);

  return (
    <div className="revest-fade-in">
      {/* Hero Section — split arquitetônico no desktop, editorial full-bleed no mobile */}
      <section className="mx-auto max-w-[1440px]">
        {/* Mobile Hero */}
        <div className="relative min-h-[76vh] w-full overflow-hidden md:hidden">
          <img
            src="/images/hero-editorial.jpg"
            alt="Campanha editorial Revest — Coleção Nº 01"
            className="absolute inset-0 h-full w-full object-cover object-center"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-t from-[#1C1B1A]/75 via-[#1C1B1A]/25 to-transparent"
          />
          <div className="relative z-10 flex min-h-[76vh] flex-col items-center justify-end px-6 pb-14 text-center">
            <span className="text-[10px] uppercase tracking-[0.22em] text-[#F5F2EC]/85">
              Coleção Nº 01
            </span>
            <h1 className="editorial-display mt-3 max-w-xs text-[34px] text-[#F5F2EC]">
              Atemporalidade na matéria e na forma.
            </h1>
            <Link
              to="/colecao"
              className="mt-7 border border-[#F5F2EC] bg-transparent px-8 py-3 text-[11px] uppercase tracking-[0.18em] text-[#F5F2EC] transition-colors hover:bg-[#F5F2EC] hover:text-[#1C1B1A]"
            >
              Ver coleção
            </Link>
          </div>
        </div>

        {/* Desktop Hero */}
        <div className="hidden md:grid md:min-h-[600px] md:grid-cols-12 lg:min-h-[640px]">
          <div className="relative overflow-hidden bg-[#D8CFC2]/40 md:col-span-7">
            <img
              src="/images/hero-editorial.jpg"
              alt="Campanha editorial Revest — Coleção Nº 01"
              className="h-full w-full object-cover object-center"
            />
          </div>

          <div className="flex flex-col justify-center bg-[#F5F2EC] px-10 py-16 md:col-span-5 lg:px-16">
            <span className="text-[11px] uppercase tracking-[0.2em] text-[#8C867E]">
              Coleção Nº 01
            </span>
            <h1 className="editorial-display mt-5 max-w-md text-[44px] text-[#1C1B1A] lg:text-[54px]">
              Atemporalidade na matéria e na forma.
            </h1>
            <p className="mt-6 max-w-sm text-[13px] font-light leading-relaxed text-[#8C867E]">
              Roupas de alfaiataria, calçados em couro e bolsas arquitetônicas
              em uma paleta silenciosa desenhada para atravessar estações.
            </p>
            <div className="mt-10">
              <Link
                to="/colecao"
                className="inline-block border border-[#1C1B1A] px-9 py-3.5 text-[11px] uppercase tracking-[0.18em] text-[#1C1B1A] transition-colors hover:bg-[#1C1B1A] hover:text-[#F5F2EC]"
              >
                Ver coleção
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Portal editorial das 3 linhas: Roupas, Calçados e Bolsas */}
      <section className="mx-auto max-w-[1440px] px-5 pt-20 md:px-10 md:pt-24">
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-3 md:gap-8">
          {CATEGORY_GATEWAYS.map((entry) => (
            <Link key={entry.title} to={entry.to} className="group block">
              <div className="aspect-[3/4] w-full overflow-hidden bg-[#D8CFC2]/25">
                <img
                  src={entry.image}
                  alt={entry.title}
                  loading="lazy"
                  className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.03]"
                />
              </div>
              <div className="mt-4 flex items-baseline justify-between">
                <h2 className="editorial-heading text-[16px] text-[#1C1B1A] group-hover:text-[#4A3B32]">
                  {entry.title}
                </h2>
                <span className="text-[11px] tracking-[0.06em] text-[#8C867E]">
                  {entry.subtitle}
                </span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Grade Curada de Produtos (dados 100% reais do PostgreSQL) */}
      <section className="mx-auto max-w-[1440px] px-5 pt-20 md:px-10 md:pt-28">
        <div className="mb-10 flex flex-col items-start justify-between gap-4 border-b border-[#8C867E]/25 pb-5 sm:flex-row sm:items-end">
          <div>
            <span className="text-[10px] uppercase tracking-[0.18em] text-[#8C867E]">
              Seleção do Ateliê
            </span>
            <h2 className="editorial-heading mt-2 text-[22px] text-[#1C1B1A] md:text-[26px]">
              Peças em Destaque
            </h2>
          </div>

          <Link
            to="/colecao"
            className="inline-flex items-center gap-2 text-[11px] uppercase tracking-[0.14em] text-[#1C1B1A] transition-colors hover:text-[#4A3B32]"
          >
            Ver tudo
            <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.25} />
          </Link>
        </div>

        {loading && <ProductSkeleton count={6} />}

        {!loading && error && (
          <div className="border border-[#8C867E]/30 bg-[#D8CFC2]/15 px-6 py-16 text-center">
            <p className="font-editorial text-2xl font-light text-[#1C1B1A]">
              Acervo temporariamente indisponível.
            </p>
            <p className="mx-auto mt-3 max-w-md text-xs leading-relaxed text-[#8C867E]">
              {error}
            </p>
            <button
              type="button"
              onClick={() => void loadCatalog()}
              className="mt-8 border border-[#1C1B1A] px-8 py-3 text-[11px] uppercase tracking-[0.16em] text-[#1C1B1A] transition-colors hover:bg-[#1C1B1A] hover:text-[#F5F2EC]"
            >
              Tentar novamente
            </button>
          </div>
        )}

        {!loading && !error && featuredProducts.length === 0 && (
          <div className="border border-[#8C867E]/30 bg-[#D8CFC2]/15 px-6 py-16 text-center">
            <Monogram size={36} className="mx-auto text-[#8C867E]" />
            <p className="font-editorial mt-5 text-2xl font-light text-[#1C1B1A]">
              O catálogo aguarda novas peças do ateliê.
            </p>
            <p className="mx-auto mt-3 max-w-md text-xs leading-relaxed text-[#8C867E]">
              Nenhuma peça foi retornada pela API até o momento. Acesse o Ateliê
              em sua conta para gerenciar o acervo.
            </p>
            <Link
              to="/conta?aba=atelie"
              className="mt-8 inline-block border border-[#1C1B1A] px-8 py-3 text-[11px] uppercase tracking-[0.16em] text-[#1C1B1A] transition-colors hover:bg-[#1C1B1A] hover:text-[#F5F2EC]"
            >
              Acessar Ateliê
            </Link>
          </div>
        )}

        {!loading && !error && featuredProducts.length > 0 && (
          <ProductGrid products={featuredProducts} allProducts={products} />
        )}
      </section>

      {/* Manifesto editorial */}
      <section className="mx-auto mt-24 max-w-[1440px] border-t border-[#8C867E]/25 px-5 pt-20 md:mt-32 md:px-10 md:pt-28">
        <div className="grid grid-cols-1 items-center gap-12 md:grid-cols-12 md:gap-16">
          <div className="md:col-span-6">
            <div className="aspect-[4/3] w-full overflow-hidden bg-[#D8CFC2]/30">
              <img
                src="/images/about-atelier.jpg"
                alt="Matérias naturais do ateliê Revest"
                loading="lazy"
                className="h-full w-full object-cover"
              />
            </div>
          </div>

          <div className="md:col-span-6 md:pl-6">
            <span className="text-[11px] uppercase tracking-[0.18em] text-[#8C867E]">
              Filosofia Revest
            </span>
            <h2 className="editorial-display mt-4 max-w-md text-[32px] text-[#1C1B1A] md:text-[40px]">
              O luxo que dispensa excessos.
            </h2>
            <p className="mt-6 max-w-md text-[13px] font-light leading-relaxed text-[#8C867E]">
              Cada peça parte da pureza do material: linho europeu, cashmere
              escovado, lã double-face e couro de curtimento vegetal cortados
              com precisão arquitetônica.
            </p>
            <Link
              to="/sobre"
              className="mt-8 inline-block border-b border-[#4A3B32] pb-1 text-[11px] uppercase tracking-[0.16em] text-[#4A3B32] transition-opacity hover:opacity-75"
            >
              Conheça a casa
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
