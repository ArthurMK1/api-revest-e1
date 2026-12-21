import { useState } from "react";
import { Link } from "react-router-dom";
import type { Roupa } from "../../types";
import { formatBRL, PLACEHOLDER_GARMENT_IMAGE } from "../../utils/format";

interface ProductCardProps {
  product: Roupa;
  secondaryImage?: string | null;
}

export function ProductCard({ product, secondaryImage }: ProductCardProps) {
  const [imgSrc, setImgSrc] = useState(product.cover);
  const [hoverBroken, setHoverBroken] = useState(false);

  const hasAlternate =
    Boolean(secondaryImage) &&
    secondaryImage !== product.cover &&
    !hoverBroken;

  return (
    <Link
      to={`/produto/${product.entityType ?? "roupas"}/${encodeURIComponent(
        product.id
      )}`}
      className="group block focus-visible:outline-1 focus-visible:outline-[#4A3B32]"
    >
      <div className="relative aspect-[3/4] w-full overflow-hidden bg-[#ECE7DE]">
        <img
          src={imgSrc}
          alt={product.name}
          loading="lazy"
          onError={() => {
            if (imgSrc !== PLACEHOLDER_GARMENT_IMAGE) {
              setImgSrc(PLACEHOLDER_GARMENT_IMAGE);
            }
          }}
          className={`h-full w-full object-cover object-center transition-all duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] ${
            hasAlternate
              ? "opacity-100 group-hover:opacity-0"
              : "group-hover:scale-[1.025]"
          }`}
        />

        {hasAlternate ? (
          <img
            src={secondaryImage!}
            alt={`${product.name} — vista alternativa`}
            loading="lazy"
            onError={() => setHoverBroken(true)}
            className="absolute inset-0 h-full w-full object-cover object-center opacity-0 transition-opacity duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:opacity-100"
          />
        ) : (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-[#1C1B1A]/0 transition-colors duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:bg-[#1C1B1A]/[0.035]"
          />
        )}
      </div>

      {/* Exibição minimalista: apenas título e preço */}
      <div className="mt-3.5 space-y-1">
        <h3 className="text-[13px] font-light tracking-[0.015em] text-[#1C1B1A]">
          <span className="card-title-underline pb-[2px]">
            {product.name}
          </span>
        </h3>
        <p className="text-[12px] font-light tabular-nums tracking-[0.02em] text-[#5E5851]">
          {formatBRL(product.price)}
        </p>
      </div>
    </Link>
  );
}
