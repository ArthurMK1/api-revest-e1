import { useEffect, useState } from "react";
import { buscarRoupaPorId, idOf, type Roupa } from "../services/itemsService";
import ProductImage from "../components/ProductImage";
import { useAuth } from "../store/authStore";

interface Props {
  id: string;
  onNavigate: (route: string) => void;
}

function formatPrice(value: number): string {
  return new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL",
  }).format(value);
}

export default function DetailPage({ id, onNavigate }: Props) {
  const { isAuthenticated } = useAuth();
  const [roupa, setRoupa] = useState<Roupa | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError(null);
    buscarRoupaPorId(id)
      .then((data) => {
        if (active) setRoupa(data);
      })
      .catch((err) => {
        console.error("Erro ao buscar roupa:", err);
        if (active) {
          setError(err instanceof Error ? err.message : "Erro ao carregar a peça.");
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [id]);

  if (loading) {
    return (
      <main className="mx-auto max-w-5xl px-6 py-16">
        <div className="grid gap-10 md:grid-cols-2">
          <div className="skeleton aspect-[3/4] w-full" />
          <div>
            <div className="skeleton h-8 w-2/3" />
            <div className="skeleton mt-4 h-5 w-1/2" />
            <div className="skeleton mt-6 h-5 w-1/3" />
          </div>
        </div>
      </main>
    );
  }

  if (error || !roupa) {
    return (
      <main className="mx-auto max-w-5xl px-6 py-24 text-center">
        <h1 className="font-display text-3xl">Peça não encontrada</h1>
        <p className="mt-3 text-sm text-ink-soft">
          {error || "O registro solicitado não existe mais no acervo."}
        </p>
        <button
          onClick={() => onNavigate("#/")}
          className="mt-8 bg-ink px-8 py-3 text-xs font-medium tracking-widest uppercase text-white transition hover:bg-ink-soft"
        >
          Voltar ao acervo
        </button>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-5xl px-6 py-12 md:py-20">
      <button
        onClick={() => onNavigate("#/")}
        className="text-xs font-medium tracking-widest uppercase text-ink-soft transition hover:text-ink"
      >
        ← Voltar
      </button>

      <div className="mt-8 grid gap-10 md:grid-cols-2">
        <div className="aspect-[3/4] w-full overflow-hidden bg-mist">
          <ProductImage src={roupa.cover} alt={roupa.name} />
        </div>

        <div className="flex flex-col">
          <p className="text-xs font-medium tracking-[0.3em] uppercase text-ink-soft">
            {roupa.category}
          </p>
          <h1 className="font-display mt-3 text-4xl leading-tight">{roupa.name}</h1>
          <p className="mt-4 text-xl">{formatPrice(roupa.price)}</p>

          <dl className="mt-8 divide-y divide-line border-t border-line text-sm">
            <div className="flex justify-between py-3">
              <dt className="text-ink-soft">Categoria</dt>
              <dd>{roupa.category}</dd>
            </div>
            <div className="flex justify-between py-3">
              <dt className="text-ink-soft">Cor</dt>
              <dd>{roupa.color}</dd>
            </div>
            <div className="flex justify-between py-3">
              <dt className="text-ink-soft">Tamanho</dt>
              <dd>{roupa.size}</dd>
            </div>
          </dl>

          {isAuthenticated && (
            <div className="mt-auto flex gap-3 pt-10">
              <button
                onClick={() => onNavigate(`#/editar/${idOf(roupa)}`)}
                className="flex-1 border border-ink px-6 py-3 text-xs font-medium tracking-widest uppercase transition hover:bg-ink hover:text-white"
              >
                Editar peça
              </button>
            </div>
          )}
        </div>
      </div>
    </main>
  );
}
