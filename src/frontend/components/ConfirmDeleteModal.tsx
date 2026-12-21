import { useState } from "react";
import type { Roupa } from "../services/itemsService";

interface Props {
  roupa: Roupa;
  onConfirm: () => Promise<void> | void;
  onCancel: () => void;
}

export default function ConfirmDeleteModal({ roupa, onConfirm, onCancel }: Props) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleConfirm = async () => {
    setLoading(true);
    setError(null);
    try {
      await onConfirm();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erro ao remover a peça.");
      setLoading(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 px-4"
      role="dialog"
      aria-modal="true"
    >
      <div className="w-full max-w-md bg-white p-8">
        <h2 className="font-display text-2xl">Remover peça</h2>
        <p className="mt-3 text-sm leading-relaxed text-ink-soft">
          Deseja realmente remover <strong>{roupa.name}</strong> do acervo? Esta ação
          não pode ser desfeita.
        </p>
        {error && <p className="mt-3 text-sm text-danger">{error}</p>}
        <div className="mt-6 flex justify-end gap-3">
          <button
            onClick={onCancel}
            disabled={loading}
            className="border border-line px-5 py-2 text-xs font-medium tracking-widest uppercase transition hover:bg-mist disabled:opacity-50"
          >
            Cancelar
          </button>
          <button
            onClick={handleConfirm}
            disabled={loading}
            className="bg-danger px-5 py-2 text-xs font-medium tracking-widest uppercase text-white transition hover:opacity-90 disabled:opacity-50"
          >
            {loading ? "Removendo..." : "Remover"}
          </button>
        </div>
      </div>
    </div>
  );
}
