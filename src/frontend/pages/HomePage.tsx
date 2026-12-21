import { useEffect, useMemo, useState } from "react";
import {
  listarRoupas,
  buscarRoupas,
  deletarRoupa,
  idOf,
  type Roupa,
  type FiltrosRoupa,
} from "../services/itemsService";
import RoupaCard from "../components/RoupaCard";
import RoupaCardSkeleton from "../components/RoupaCardSkeleton";
import ConfirmDeleteModal from "../components/ConfirmDeleteModal";
import { useToast } from "../store/toastStore";
import { useAuth } from "../store/authStore";

interface Props {
  onNavigate: (route: string) => void;
}

const HERO_IMAGE =
  "https://images.pexels.com/photos/8499032/pexels-photo-8499032.jpeg?auto=compress&cs=tinysrgb&w=1400";

const BRANDS = [
  "LINHA AURORA",
  "ATELIÊ NEVE",
  "CASA LIS",
  "FORMA PURA",
  "ESTÚDIO GRAÇA",
  "VÉSPER",
];

export default function HomePage({ onNavigate }: Props) {
  const { showToast } = useToast();
  const { isAuthenticated } = useAuth();
  const [roupas, setRoupas] = useState<Roupa[]>([]);
  const [loading, setLoading] = useState(true);
  const [isFirstLoad, setIsFirstLoad] = useState(true);
  const [searching, setSearching] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pendingDelete, setPendingDelete] = useState<Roupa | null>(null);
  const [termo, setTermo] = useState("");
  const [categoria, setCategoria] = useState("");

  async function carregar() {
    setLoading(true);
    setError(null);
    try {
      const data = await listarRoupas();
      setRoupas(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erro ao carregar o acervo.");
      console.error("Erro ao listar roupas:", err);
    } finally {
      setLoading(false);
      setIsFirstLoad(false);
    }
  }

  useEffect(() => {
    carregar();
  }, []);

  async function handleSearch(e: React.FormEvent) {
    e.preventDefault();
    const filtros: FiltrosRoupa = { nome: termo, categoria };
    if (!termo && !categoria) {
      carregar();
      return;
    }
    setSearching(true);
    setError(null);
    try {
      const data = await buscarRoupas(filtros);
      setRoupas(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erro na busca.");
      console.error("Erro na busca:", err);
    } finally {
      setSearching(false);
    }
  }

  async function handleConfirmDelete() {
    if (!pendingDelete) return;
    await deletarRoupa(idOf(pendingDelete));
    setRoupas((prev) => prev.filter((r) => idOf(r) !== idOf(pendingDelete)));
    setPendingDelete(null);
    showToast("Peça removida com sucesso.", "success");
  }

  const categorias = useMemo(() => {
    const set = new Set(roupas.map((r) => r.category).filter(Boolean));
    return Array.from(set).sort();
  }, [roupas]);

  const showSkeletons = (loading && isFirstLoad) || (searching && roupas.length === 0);

  return (
    <main>
      {/* Hero */}
      <section className="mx-auto max-w-7xl px-6 pt-10 pb-16 md:pt-16 md:pb-24">
        <div className="grid items-center gap-10 md:grid-cols-2">
          <div>
            <p className="text-xs font-medium tracking-[0.3em] uppercase text-ink-soft">
              Coleção 2026
            </p>
            <h1 className="font-display mt-4 text-5xl leading-[1.1] md:text-6xl">
              O essencial,
              <br />
              em cada ponto.
            </h1>
            <p className="mt-6 max-w-md leading-relaxed text-ink-soft">
              Curadoria de peças atemporais em tons neutros, tecidos naturais e
              alfaiataria precisa. Menos, porém melhor.
            </p>
            <button
              onClick={() =>
                document
                  .getElementById("acervo")
                  ?.scrollIntoView({ behavior: "smooth", block: "start" })
              }
              className="mt-8 bg-ink px-8 py-3 text-xs font-medium tracking-widest uppercase text-white transition hover:bg-ink-soft"
            >
              Ver acervo
            </button>
          </div>
          <div className="aspect-[4/5] w-full overflow-hidden bg-mist">
            <img
              src={HERO_IMAGE}
              alt="Modelo em estúdio com look neutro"
              className="h-full w-full object-cover object-center"
            />
          </div>
        </div>
      </section>

      {/* Faixa de marcas */}
      <section className="w-full bg-ink py-6">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-center gap-x-12 gap-y-3 px-6">
          {BRANDS.map((brand) => (
            <span
              key={brand}
              className="font-display text-sm tracking-[0.25em] text-white/70 uppercase"
            >
              {brand}
            </span>
          ))}
        </div>
      </section>

      {/* Acervo */}
      <section id="acervo" className="mx-auto max-w-7xl px-6 py-16 md:py-24">
        <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <div>
            <h2 className="font-display text-3xl">Acervo</h2>
            <p className="mt-2 text-sm text-ink-soft">
              {roupas.length > 0
                ? `${roupas.length} peça${roupas.length > 1 ? "s" : ""} disponíveis`
                : "Peças da estação"}
            </p>
          </div>

          <form onSubmit={handleSearch} className="flex flex-col gap-2 sm:flex-row">
            <input
              type="text"
              value={termo}
              onChange={(e) => setTermo(e.target.value)}
              placeholder="Buscar por nome..."
              className="w-full border border-line px-4 py-2 text-sm outline-none transition focus:border-ink sm:w-56"
            />
            <select
              value={categoria}
              onChange={(e) => setCategoria(e.target.value)}
              className="w-full border border-line px-4 py-2 text-sm outline-none transition focus:border-ink sm:w-44"
            >
              <option value="">Todas as categorias</option>
              {categorias.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
            <button
              type="submit"
              disabled={searching}
              className="bg-ink px-6 py-2 text-xs font-medium tracking-widest uppercase text-white transition hover:bg-ink-soft disabled:opacity-50"
            >
              {searching ? "..." : "Buscar"}
            </button>
          </form>
        </div>

        {isAuthenticated && (
          <div className="mt-8">
            <button
              onClick={() => onNavigate("#/nova")}
              className="border border-ink px-6 py-2 text-xs font-medium tracking-widest uppercase transition hover:bg-ink hover:text-white"
            >
              + Nova peça
            </button>
          </div>
        )}

        {error && (
          <div className="mt-10 border border-danger/30 bg-danger/5 p-6 text-sm text-danger">
            {error}
            <button
              onClick={carregar}
              className="ml-3 underline underline-offset-2"
            >
              Tentar novamente
            </button>
          </div>
        )}

        {showSkeletons && (
          <div className="mt-10 grid grid-cols-1 gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {Array.from({ length: 8 }).map((_, i) => (
              <RoupaCardSkeleton key={i} />
            ))}
          </div>
        )}

        {!showSkeletons && !error && roupas.length === 0 && (
          <div className="mt-16 flex flex-col items-center py-16 text-center">
            <p className="font-display text-2xl">Nada por aqui ainda</p>
            <p className="mt-2 max-w-sm text-sm text-ink-soft">
              {termo || categoria
                ? "Nenhuma peça corresponde à sua busca. Tente outros termos ou limpe os filtros."
                : "O acervo está vazio. Entre para cadastrar a primeira peça da coleção."}
            </p>
            {(termo || categoria) && (
              <button
                onClick={() => {
                  setTermo("");
                  setCategoria("");
                  carregar();
                }}
                className="mt-6 border border-ink px-6 py-2 text-xs font-medium tracking-widest uppercase transition hover:bg-ink hover:text-white"
              >
                Limpar filtros
              </button>
            )}
          </div>
        )}

        {!showSkeletons && roupas.length > 0 && (
          <div className="mt-10 grid grid-cols-1 gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {roupas.map((roupa) => (
              <RoupaCard
                key={idOf(roupa)}
                roupa={roupa}
                onOpen={(id) => onNavigate(`#/roupa/${id}`)}
                onEdit={(r) => onNavigate(`#/editar/${idOf(r)}`)}
                onDelete={setPendingDelete}
              />
            ))}
          </div>
        )}
      </section>

      {pendingDelete && (
        <ConfirmDeleteModal
          roupa={pendingDelete}
          onConfirm={handleConfirmDelete}
          onCancel={() => setPendingDelete(null)}
        />
      )}
    </main>
  );
}
