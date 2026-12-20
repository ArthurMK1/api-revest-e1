import { ChevronDown, X } from "lucide-react";
import type { ProductEntityType, SortOption } from "../../types";

interface FilterBarProps {
  categories: string[];
  sizes: string[];
  colors: string[];
  selectedType?: ProductEntityType | "";
  selectedCategory: string;
  selectedSize: string;
  selectedColor: string;
  sortBy: SortOption;
  searchQuery: string;
  totalCount: number;
  onTypeChange?: (value: ProductEntityType | "") => void;
  onCategoryChange: (value: string) => void;
  onSizeChange: (value: string) => void;
  onColorChange: (value: string) => void;
  onSortChange: (value: SortOption) => void;
  onClearAll: () => void;
}

function MinimalSelect({
  id,
  label,
  value,
  options,
  placeholder,
  onChange,
}: {
  id: string;
  label: string;
  value: string;
  options: Array<{ value: string; label: string }>;
  placeholder: string;
  onChange: (value: string) => void;
}) {
  return (
    <div className="relative inline-flex items-center">
      <label htmlFor={id} className="sr-only">
        {label}
      </label>
      <select
        id={id}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className={`appearance-none bg-transparent py-1.5 pr-5 text-[11px] uppercase tracking-[0.12em] transition-colors focus:outline-none ${
          value ? "text-[#4A3B32]" : "text-[#1C1B1A]"
        }`}
      >
        <option value="">{placeholder}</option>
        {options.map((opt) => (
          <option key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </select>
      <ChevronDown
        className="pointer-events-none absolute right-0 h-3 w-3 text-[#8C867E]"
        strokeWidth={1.25}
      />
    </div>
  );
}

export function FilterBar({
  categories,
  sizes,
  colors,
  selectedType = "",
  selectedCategory,
  selectedSize,
  selectedColor,
  sortBy,
  searchQuery,
  totalCount,
  onTypeChange,
  onCategoryChange,
  onSizeChange,
  onColorChange,
  onSortChange,
  onClearAll,
}: FilterBarProps) {
  const hasFilters = Boolean(
    selectedType || selectedCategory || selectedSize || selectedColor || searchQuery
  );

  return (
    <div className="border-y border-[#8C867E]/25 py-3.5">
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        {/* Filtros à esquerda */}
        <div className="flex flex-wrap items-center gap-x-6 gap-y-2.5">
          <span className="text-[11px] uppercase tracking-[0.12em] text-[#8C867E]">
            Filtrar por
          </span>

          {onTypeChange && (
            <MinimalSelect
              id="filter-type"
              label="Filtrar por linha"
              value={selectedType}
              placeholder="Linha"
              options={[
                { value: "roupas", label: "Roupas" },
                { value: "calcados", label: "Calçados" },
                { value: "bolsas", label: "Bolsas" },
              ]}
              onChange={(value) =>
                onTypeChange(value as ProductEntityType | "")
              }
            />
          )}

          <MinimalSelect
            id="filter-category"
            label="Filtrar por categoria"
            value={selectedCategory}
            placeholder="Categoria"
            options={categories.map((cat) => ({ value: cat, label: cat }))}
            onChange={onCategoryChange}
          />

          <MinimalSelect
            id="filter-size"
            label="Filtrar por tamanho"
            value={selectedSize}
            placeholder="Tamanho"
            options={sizes.map((size) => ({ value: size, label: size }))}
            onChange={onSizeChange}
          />

          <MinimalSelect
            id="filter-color"
            label="Filtrar por cor"
            value={selectedColor}
            placeholder="Cor"
            options={colors.map((color) => ({ value: color, label: color }))}
            onChange={onColorChange}
          />

          {hasFilters && (
            <button
              type="button"
              onClick={onClearAll}
              className="inline-flex items-center gap-1 text-[11px] uppercase tracking-[0.1em] text-[#4A3B32] transition-opacity hover:opacity-75"
            >
              <X className="h-3 w-3" strokeWidth={1.25} />
              Limpar
            </button>
          )}
        </div>

        {/* Ordenação e contagem à direita */}
        <div className="flex items-center justify-between gap-6 md:justify-end">
          <span className="text-[11px] tracking-[0.06em] text-[#8C867E]">
            {totalCount} {totalCount === 1 ? "peça" : "peças"}
          </span>

          <MinimalSelect
            id="sort-products"
            label="Ordenar por"
            value={sortBy}
            placeholder="Ordenar por"
            options={[
              { value: "featured", label: "Destaques" },
              { value: "price_asc", label: "Menor preço" },
              { value: "price_desc", label: "Maior preço" },
              { value: "name_asc", label: "Nome A–Z" },
            ]}
            onChange={(value) => onSortChange((value || "featured") as SortOption)}
          />
        </div>
      </div>

      {searchQuery && (
        <p className="mt-3 border-t border-[#8C867E]/15 pt-2.5 text-[11px] tracking-[0.04em] text-[#8C867E]">
          Buscando por: <span className="text-[#1C1B1A]">“{searchQuery}”</span>
        </p>
      )}
    </div>
  );
}
