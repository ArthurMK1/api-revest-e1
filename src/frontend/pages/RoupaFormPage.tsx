import { useEffect, useState } from "react";
import {
  cadastrarRoupa,
  atualizarRoupa,
  buscarRoupaPorId,
  type RoupaInput,
} from "../services/itemsService";
import { useToast } from "../store/toastStore";

interface Props {
  id?: string | null;
  onNavigate: (route: string) => void;
}

const EMPTY: RoupaInput = {
  name: "",
  category: "",
  color: "",
  size: "",
  price: 0,
  cover: "",
};

export default function RoupaFormPage({ id, onNavigate }: Props) {
  const { showToast } = useToast();
  const isEdit = Boolean(id);
  const [form, setForm] = useState<RoupaInput>(EMPTY);
  const [loading, setLoading] = useState(isEdit);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (!id) return;
    let active = true;
    buscarRoupaPorId(id)
      .then((data) => {
        if (!active) return;
        setForm({
          name: data.name || "",
          category: data.category || "",
          color: data.color || "",
          size: data.size || "",
          price: data.price || 0,
          cover: data.cover || "",
        });
      })
      .catch((err) => {
        console.error("Erro ao carregar peça:", err);
        showToast(
          err instanceof Error ? err.message : "Erro ao carregar a peça.",
          "error"
        );
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [id, showToast]);

  function validate(): boolean {
    const errors: Record<string, string> = {};
    if (form.name.trim().length < 4) {
      errors.name = "O nome deve ter pelo menos 4 caracteres.";
    }
    if (!form.category.trim()) {
      errors.category = "Informe a categoria.";
    }
    if (!form.color.trim()) {
      errors.color = "Informe a cor.";
    }
    if (!form.size.trim()) {
      errors.size = "Informe o tamanho.";
    } else if (form.size.trim().length > 3) {
      errors.size = "O tamanho deve ter no máximo 3 caracteres.";
    }
    if (!Number.isFinite(form.price) || form.price <= 0) {
      errors.price = "Informe um preço positivo.";
    }
    if (form.cover && !/^https?:\/\/.+/i.test(form.cover.trim())) {
      errors.cover = "A capa deve ser uma URL válida.";
    }
    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!validate()) return;
    setIsSubmitting(true);
    try {
      const payload: RoupaInput = {
        ...form,
        name: form.name.trim(),
        category: form.category.trim(),
        color: form.color.trim(),
        size: form.size.trim().toUpperCase(),
        cover: form.cover?.trim() || "",
      };
      if (isEdit && id) {
        await atualizarRoupa(id, payload);
        showToast("Peça atualizada com sucesso.", "success");
      } else {
        await cadastrarRoupa(payload);
        showToast("Peça cadastrada com sucesso.", "success");
      }
      onNavigate("#/");
    } catch (err) {
      console.error("Erro ao salvar peça:", err);
      showToast(
        err instanceof Error ? err.message : "Erro ao salvar a peça.",
        "error"
      );
      setIsSubmitting(false);
    }
  }

  const inputClass =
    "w-full border border-line px-4 py-2.5 text-sm outline-none transition focus:border-ink";

  if (loading) {
    return (
      <main className="mx-auto max-w-2xl px-6 py-16">
        <div className="skeleton h-8 w-1/2" />
        <div className="skeleton mt-8 h-10 w-full" />
        <div className="skeleton mt-4 h-10 w-full" />
        <div className="skeleton mt-4 h-10 w-full" />
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-2xl px-6 py-12 md:py-20">
      <button
        onClick={() => onNavigate("#/")}
        className="text-xs font-medium tracking-widest uppercase text-ink-soft transition hover:text-ink"
      >
        ← Voltar
      </button>

      <h1 className="font-display mt-6 text-4xl">
        {isEdit ? "Editar peça" : "Nova peça"}
      </h1>
      <p className="mt-2 text-sm text-ink-soft">
        {isEdit
          ? "Atualize os dados da peça no acervo."
          : "Preencha os dados para cadastrar uma nova peça no acervo."}
      </p>

      <form onSubmit={handleSubmit} noValidate className="mt-10 flex flex-col gap-5">
        <div>
          <label className="text-xs font-medium tracking-widest uppercase text-ink-soft">
            Nome
          </label>
          <input
            type="text"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            className={`mt-2 ${inputClass}`}
            placeholder="Ex.: Vestido Aurora Escarlate"
          />
          {fieldErrors.name && (
            <p className="mt-1 text-xs text-danger">{fieldErrors.name}</p>
          )}
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <label className="text-xs font-medium tracking-widest uppercase text-ink-soft">
              Categoria
            </label>
            <input
              type="text"
              value={form.category}
              onChange={(e) => setForm({ ...form, category: e.target.value })}
              className={`mt-2 ${inputClass}`}
              placeholder="Ex.: Vestido"
            />
            {fieldErrors.category && (
              <p className="mt-1 text-xs text-danger">{fieldErrors.category}</p>
            )}
          </div>
          <div>
            <label className="text-xs font-medium tracking-widest uppercase text-ink-soft">
              Cor
            </label>
            <input
              type="text"
              value={form.color}
              onChange={(e) => setForm({ ...form, color: e.target.value })}
              className={`mt-2 ${inputClass}`}
              placeholder="Ex.: Areia"
            />
            {fieldErrors.color && (
              <p className="mt-1 text-xs text-danger">{fieldErrors.color}</p>
            )}
          </div>
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <label className="text-xs font-medium tracking-widest uppercase text-ink-soft">
              Tamanho
            </label>
            <input
              type="text"
              value={form.size}
              onChange={(e) => setForm({ ...form, size: e.target.value })}
              className={`mt-2 ${inputClass}`}
              placeholder="Ex.: M"
              maxLength={3}
            />
            {fieldErrors.size && (
              <p className="mt-1 text-xs text-danger">{fieldErrors.size}</p>
            )}
          </div>
          <div>
            <label className="text-xs font-medium tracking-widest uppercase text-ink-soft">
              Preço (R$)
            </label>
            <input
              type="number"
              step="0.01"
              min="0"
              value={form.price || ""}
              onChange={(e) => setForm({ ...form, price: Number(e.target.value) })}
              className={`mt-2 ${inputClass}`}
              placeholder="0,00"
            />
            {fieldErrors.price && (
              <p className="mt-1 text-xs text-danger">{fieldErrors.price}</p>
            )}
          </div>
        </div>

        <div>
          <label className="text-xs font-medium tracking-widest uppercase text-ink-soft">
            URL da imagem (opcional)
          </label>
          <input
            type="url"
            value={form.cover || ""}
            onChange={(e) => setForm({ ...form, cover: e.target.value })}
            className={`mt-2 ${inputClass}`}
            placeholder="https://..."
          />
          {fieldErrors.cover && (
            <p className="mt-1 text-xs text-danger">{fieldErrors.cover}</p>
          )}
          <p className="mt-1 text-xs text-ink-soft">
            Se deixado vazio ou indisponível, uma imagem de estúdio será exibida
            automaticamente.
          </p>
        </div>

        <div className="mt-4 flex gap-3">
          <button
            type="submit"
            disabled={isSubmitting}
            className="flex-1 bg-ink px-6 py-3 text-xs font-medium tracking-widest uppercase text-white transition hover:bg-ink-soft disabled:opacity-50"
          >
            {isSubmitting
              ? "Salvando..."
              : isEdit
                ? "Salvar alterações"
                : "Cadastrar peça"}
          </button>
          <button
            type="button"
            onClick={() => onNavigate("#/")}
            disabled={isSubmitting}
            className="border border-line px-6 py-3 text-xs font-medium tracking-widest uppercase transition hover:bg-mist disabled:opacity-50"
          >
            Cancelar
          </button>
        </div>
      </form>
    </main>
  );
}
