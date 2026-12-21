import type { Roupa } from "../../types";
import { groupProductVariants } from "../../utils/editorial";
import { ProductCard } from "./ProductCard";

interface ProductGridProps {
  products: Roupa[];
  allProducts?: Roupa[];
}

export function ProductGrid({ products, allProducts }: ProductGridProps) {
  const reference = allProducts ?? products;

  return (
    <div className="grid grid-cols-2 gap-x-5 gap-y-12 md:gap-x-8 md:gap-y-16 lg:grid-cols-3">
      {products.map((product) => {
        const { secondaryCover } = groupProductVariants(reference, product);
        return (
          <ProductCard
            key={`${product.entityType ?? "roupas"}-${product.id}`}
            product={product}
            secondaryImage={secondaryCover}
          />
        );
      })}
    </div>
  );
}
