import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import type { CatalogItem, ProductEntityType } from "../types";
import {
  ENTITY_LABELS,
  getByEntityAndId,
  isValidEntityType,
  listByEntity,
} from "../services/catalogService";
import { useCart } from "../context/CartContext";
import { useToast } from "../context/ToastContext";
import {
  formatBRL,
  normalizeText,
  PLACEHOLDER_GARMENT_IMAGE,
} from "../utils/format";
import { getEditorialSpecs, groupProductVariants } from "../utils/editorial";
import { Accordion } from "../components/product/Accordion";
import { ProductGrid } from "../components/product/ProductGrid";

export function ProductDetailPage() {
  const { tipo, id } = useParams<{ tipo?: string; id: string }>();
  const entityType: ProductEntityType = isValidEntityType(tipo)
    ? tipo
    : "roupas";

  const navigate = useNavigate();
  const { addItem } = useCart();
  const { showToast } = useToast();

  const [product, setProduct] = useState<CatalogItem | null>(null);
  const [allProducts, setAllProducts] = useState<CatalogItem[]>([]);
  const [selectedSize, setSelectedSize] = useState<string>("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!id) {
      setError("Peça não encontrada.");
      setLoading(false);
      return;
    }

    let cancelled = false;
    setLoading(true);
    setError(null);

    Promise.all([
      getByEntityAndId(entityType, id),
      listByEntity(entityType).catch(() => []),
    ])
      .then(([item, list]) => {
        if (cancelled) return;
        setProduct(item);
        setAllProducts(list);
        setSelectedSize((item.size || "U").trim().toUpperCase());
      })
      .catch((err) => {
        if (cancelled) return;
        setProduct(null);
        setError(
          err instanceof Error
            ? err.message
            : "Não foi possível carregar os detalhes desta peça."
        );
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [entityType, id]);

  const variantGroup = useMemo(() => {
    if (!product) return null;
    return groupProductVariants(allProducts, product);
  }, [allProducts, product]);

  const specs = useMemo(() => {
    if (!product) return null;
    return getEditorialSpecs(
      product.category,
      product.color,
      selectedSize || product.size,
      entityType
    );
  }, [product, selectedSize, entityType]);

  const relatedProducts = useMemo(() => {
    if (!product) return [];
    const currentName = normalizeText(product.name);
    const sameCategory = allProducts.filter(
      (item) =>
        item.id !== product.id &&
        normalizeText(item.name) !== currentName &&
        normalizeText(item.category) === normalizeText(product.category)
    );
    const fallback = allProducts.filter(
      (item) =>
        item.id !== product.id && normalizeText(item.name) !== currentName
    );
    return (sameCategory.length > 0 ? sameCategory : fallback).slice(0, 3);
  }, [allProducts, product]);

  if (loading) {
    return (
      <div className="mx-auto max-w-[1440px] px-5 pt-10 md:px-10 md:pt-14">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-[1.85fr_1fr] lg:gap-16">
          <div className="space-y-4">
            <div className="revest-skeleton aspect-[3/4] w-full" />
          </div>
          <div className="space-y-5 pt-4">
            <div className="revest-skeleton h-3 w-24" />
            <div className="revest-skeleton h-9 w-3/4" />
            <div className="revest-skeleton h-5 w-28" />
            <div className="revest-skeleton mt-8 h-12 w-full" />
          </div>
        </div>
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="mx-auto max-w-[1440px] px-5 py-24 text-center md:px-10">
        <p className="font-editorial text-3xl font-light text-[#1C1B1A]">
          Peça não encontrada.
        </p>
        <p className="mt-3 text-xs text-[#8C867E]">
          {error ?? "Este item pode ter sido removido do catálogo."}
        </p>
        <Link
          to="/colecao"
          className="mt-8 inline-block border border-[#1C1B1A] px-8 py-3 text-[11px] uppercase tracking-[0.16em] text-[#1C1B1A] transition-colors hover:bg-[#1C1B1A] hover:text-[#F5F2EC]"
        >
          Voltar ao catálogo
        </Link>
      </div>
    );
  }

  const sizesToShow =
    variantGroup && variantGroup.availableSizes.length > 0
      ? variantGroup.availableSizes
      : [(product.size || "U").trim().toUpperCase()];

  const galleryImages = [
    product.cover,
    ...(variantGroup?.secondaryCover ? [variantGroup.secondaryCover] : []),
  ];

  const handleSizeSelect = (size: string) => {
    setSelectedSize(size);
    const matchingVariant = variantGroup?.variants.find(
      (item) => item.size.trim().toUpperCase() === size
    );
    if (matchingVariant && matchingVariant.id !== product.id) {
      navigate(`/produto/${entityType}/${encodeURIComponent(matchingVariant.id)}`, {
        replace: true,
      });
    }
  };

  const handleAddToBag = () => {
    addItem(product, selectedSize || product.size, true);
    showToast(`${product.name} adicionada à sacola.`);
  };

  return (
    <div className="revest-fade-in mx-auto max-w-[1440px] px-5 pt-8 md:px-10 md:pt-12">
      {/* Navegação de retorno */}
      <div className="mb-8 flex items-center justify-between text-[11px] uppercase tracking-[0.12em] text-[#8C867E]">
        <Link
          to={`/colecao?tipo=${entityType}`}
          className="inline-flex items-center gap-2 transition-colors hover:text-[#1C1B1A]"
        >
          <ArrowLeft className="h-3.5 w-3.5" strokeWidth={1.25} />
          Voltar a {ENTITY_LABELS[entityType]}
        </Link>
        <Link
          to={`/colecao?tipo=${entityType}&categoria=${encodeURIComponent(
            product.category
          )}`}
          className="hidden hover:text-[#1C1B1A] sm:inline"
        >
          {product.category}
        </Link>
      </div>

      {/* Layout 2 colunas: ~65% galeria vertical / ~35% coluna de compra */}
      <div className="grid grid-cols-1 gap-10 lg:grid-cols-[1.85fr_1fr] lg:gap-16">
        <div className="space-y-4">
          {galleryImages.map((src, index) => (
            <div
              key={`${src}-${index}`}
              className="aspect-[3/4] w-full overflow-hidden bg-[#D8CFC2]/25"
            >
              <img
                src={src}
                alt={
                  index === 0
                    ? product.name
                    : `${product.name} — vista ${index + 1}`
                }
                onError={(e) => {
                  e.currentTarget.src = PLACEHOLDER_GARMENT_IMAGE;
                }}
                className="h-full w-full object-cover object-center"
              />
            </div>
          ))}

          {galleryImages.length === 1 && (
            <div className="hidden aspect-[4/3] w-full overflow-hidden bg-[#D8CFC2]/25 lg:block">
              <img
                src={product.cover}
                alt={`${product.name} — detalhe de textura`}
                onError={(e) => {
                  e.currentTarget.src = PLACEHOLDER_GARMENT_IMAGE;
                }}
                className="h-full w-full scale-110 object-cover object-center"
              />
            </div>
          )}
        </div>

        <div className="lg:sticky lg:top-28 lg:self-start">
          <span className="text-[10px] uppercase tracking-[0.2em] text-[#8C867E]">
            {ENTITY_LABELS[entityType]} · {product.category}
          </span>

          <h1 className="editorial-display mt-3 text-[32px] text-[#1C1B1A] md:text-[38px]">
            {product.name}
          </h1>

          <p className="mt-4 text-[16px] font-light tabular-nums tracking-[0.02em] text-[#1C1B1A]">
            {formatBRL(product.price)}
          </p>

          <div className="mt-8 border-t border-[#8C867E]/25 pt-6">
            <div className="flex items-center justify-between text-[11px] uppercase tracking-[0.12em]">
              <span className="text-[#8C867E]">Cor</span>
              <span className="text-[#1C1B1A]">{product.color}</span>
            </div>

            {variantGroup && variantGroup.availableColors.length > 1 && (
              <div className="mt-3 flex flex-wrap gap-2">
                {variantGroup.availableColors.map((color) => {
                  const isActive =
                    normalizeText(color) === normalizeText(product.color);
                  const target = variantGroup.variants.find(
                    (v) => normalizeText(v.color) === normalizeText(color)
                  );
                  return (
                    <button
                      key={color}
                      type="button"
                      onClick={() => {
                        if (target && target.id !== product.id) {
                          navigate(
                            `/produto/${entityType}/${encodeURIComponent(
                              target.id
                            )}`,
                            { replace: true }
                          );
                        }
                      }}
                      className={`border px-3 py-1.5 text-[11px] tracking-[0.06em] transition-colors ${
                        isActive
                          ? "border-[#1C1B1A] bg-[#1C1B1A] text-[#F5F2EC]"
                          : "border-[#8C867E]/35 text-[#1C1B1A] hover:border-[#1C1B1A]"
                      }`}
                    >
                      {color}
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          <div className="mt-6">
            <div className="flex items-center justify-between text-[11px] uppercase tracking-[0.12em]">
              <span className="text-[#8C867E]">
                {entityType === "calcados" ? "Numeração" : "Tamanho"}
              </span>
              <span className="text-[#1C1B1A]">
                {selectedSize || product.size}
              </span>
            </div>

            <div className="mt-3 flex flex-wrap gap-2">
              {sizesToShow.map((size) => {
                const active = selectedSize === size;
                return (
                  <button
                    key={size}
                    type="button"
                    aria-pressed={active}
                    onClick={() => handleSizeSelect(size)}
                    className={`min-w-12 border px-4 py-2.5 text-[11px] uppercase tracking-[0.12em] transition-colors ${
                      active
                        ? "border-[#1C1B1A] bg-[#1C1B1A] text-[#F5F2EC]"
                        : "border-[#8C867E]/35 bg-transparent text-[#1C1B1A] hover:border-[#1C1B1A]"
                    }`}
                  >
                    {size}
                  </button>
                );
              })}
            </div>
          </div>

          <button
            type="button"
            onClick={handleAddToBag}
            className="mt-8 w-full bg-[#1C1B1A] py-4 text-[11px] font-normal uppercase tracking-[0.18em] text-[#F5F2EC] transition-colors hover:bg-[#4A3B32]"
          >
            Adicionar à sacola
          </button>

          <p className="mt-3 text-center text-[11px] tracking-[0.04em] text-[#8C867E]">
            Envio cortesia em compras acima de R$ 1.200
          </p>

          {specs && (
            <div className="mt-10">
              <Accordion
                items={[
                  {
                    id: "composicao",
                    title: "Composição",
                    content: specs.composition,
                  },
                  {
                    id: "medidas",
                    title: specs.measurementsLabel,
                    content: specs.measurements,
                  },
                  {
                    id: "cuidados",
                    title: "Cuidados",
                    content: specs.care,
                  },
                ]}
              />
            </div>
          )}
        </div>
      </div>

      {relatedProducts.length > 0 && (
        <section className="mt-24 border-t border-[#8C867E]/25 pt-16 md:mt-32">
          <h2 className="editorial-heading mb-10 text-[20px] text-[#1C1B1A]">
            Combine com
          </h2>
          <ProductGrid products={relatedProducts} allProducts={allProducts} />
        </section>
      )}
    </div>
  );
}
