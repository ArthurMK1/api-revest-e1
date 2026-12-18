import ProductImage from "./ProductImage";
import { idOf, type Roupa } from "../services/itemsService";
import { useAuth } from "../store/authStore";

interface Props {
  roupa: Roupa;
  onOpen: (id: string) => void;
  onEdit: (roupa: Roupa) => void;
  onDelete: (roupa: Roupa) => void;
}

function formatPrice(value: number): string {
  return new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL",
  }).format(value);
}

export default function RoupaCard({ roupa, onOpen, onEdit, onDelete }: Props) {
  const { isAuthenticated } = useAuth();
  const id = idOf(roupa);

  return (
    <article className="group flex h-full flex-col">
      <button
        onClick={() => onOpen(id)}
        className="relative aspect-[3/4] w-full overflow-hidden bg-mist text-left"
        aria-label={`Ver detalhes de ${roupa.name}`}
      >
        <ProductImage
          src={roupa.cover}
          alt={roupa.name}
          className="transition-transform duration-700 group-hover:scale-105"
        />
        <span className="absolute top-3 left-3 bg-white/90 px-3 py-1 text-[11px] font-medium tracking-widest uppercase text-ink">
          {roupa.category}
        </span>
      </button>

      <div className="flex flex-1 flex-col pt-4">
        <h3 className="font-display text-lg leading-tight">{roupa.name}</h3>
        <p className="mt-1 text-sm text-ink-soft">
          {roupa.color} · Tam {roupa.size}
        </p>
        <p className="mt-2 text-sm font-medium">{formatPrice(roupa.price)}</p>

        {isAuthenticated && (
          <div className="mt-auto flex gap-2 pt-4">
            <button
              onClick={() => onEdit(roupa)}
              className="flex-1 border border-line px-3 py-2 text-xs font-medium tracking-widest uppercase transition hover:bg-ink hover:text-white"
            >
              Editar
            </button>
            <button
              onClick={() => onDelete(roupa)}
              className="flex-1 border border-line px-3 py-2 text-xs font-medium tracking-widest uppercase text-danger transition hover:bg-danger hover:text-white"
            >
              Excluir
            </button>
          </div>
        )}
      </div>
    </article>
  );
}
