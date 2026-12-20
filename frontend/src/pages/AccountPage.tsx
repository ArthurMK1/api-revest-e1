import { useCallback, useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { LogOut, Pencil, Plus, Trash2 } from "lucide-react";
import type { CatalogItem, ProductEntityType } from "../types";
import { useAuth } from "../context/AuthContext";
import { useCart } from "../context/CartContext";
import { useToast } from "../context/ToastContext";
import {
  ALL_ENTITY_TYPES,
  createByEntity,
  deleteByEntity,
  ENTITY_LABELS,
  listByEntity,
  updateByEntity,
} from "../services/catalogService";
import { ApiError } from "../services/apiClient";
import {
  formatBRL,
  isSafeImageUrl,
  PLACEHOLDER_GARMENT_IMAGE,
} from "../utils/format";

interface GarmentFormState {
  name: string;
  category: string;
  size: string;
  color: string;
  price: string;
  cover: string;
}

const EMPTY_FORM: GarmentFormState = {
  name: "",
  category: "",
  size: "",
  color: "",
  price: "",
  cover: "",
};

const SIZE_CONFIG: Record<
  ProductEntityType,
  { label: string; maxLength: number; placeholder: string }
> = {
  roupas: { label: "Tamanho (máx. 3) *", maxLength: 3, placeholder: "M" },
  calcados: { label: "Numeração (máx. 4) *", maxLength: 4, placeholder: "38" },
  bolsas: { label: "Tamanho (máx. 10) *", maxLength: 10, placeholder: "Mini" },
};

const INPUT_CLASS =
  "w-full border-b border-[#8C867E]/45 bg-transparent py-2.5 text-sm text-[#1C1B1A] placeholder:text-[#8C867E]/70 focus:border-[#1C1B1A] focus:outline-none";

export function AccountPage() {
  const { user, isAuthenticated, login, register, logout } = useAuth();
  const { orders } = useCart();
  const { showToast } = useToast();
  const [searchParams, setSearchParams] = useSearchParams();

  // Estado de autenticação (deslogado)
  const [authTab, setAuthTab] = useState<"login" | "register">("login");
  const [authName, setAuthName] = useState("");
  const [authEmail, setAuthEmail] = useState("");
  const [authPassword, setAuthPassword] = useState("");
  const [authLoading, setAuthLoading] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  // Estado logado
  const activeTab =
    searchParams.get("aba") === "atelie" ? "atelie" : "pedidos";

  // Estado do Ateliê (CRUD real autenticado nas 3 entidades)
  const [entityType, setEntityType] = useState<ProductEntityType>("roupas");
  const [catalog, setCatalog] = useState<CatalogItem[]>([]);
  const [catalogLoading, setCatalogLoading] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [form, setForm] = useState<GarmentFormState>(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const loadCatalog = useCallback(
    async (target: ProductEntityType) => {
      setCatalogLoading(true);
      try {
        const data = await listByEntity(target);
        setCatalog(data);
      } catch {
        showToast(
          `Não foi possível carregar ${ENTITY_LABELS[target].toLowerCase()}.`,
          "error"
        );
      } finally {
        setCatalogLoading(false);
      }
    },
    [showToast]
  );

  useEffect(() => {
    if (isAuthenticated && activeTab === "atelie") {
      void loadCatalog(entityType);
    }
  }, [isAuthenticated, activeTab, entityType, loadCatalog]);

  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    setAuthLoading(true);
    try {
      if (authTab === "login") {
        await login({ email: authEmail, password: authPassword });
        showToast("Bem-vindo de volta à Revest.");
      } else {
        await register({
          name: authName,
          email: authEmail,
          password: authPassword,
        });
        await login({ email: authEmail, password: authPassword });
        showToast("Conta criada com sucesso.");
      }
      setAuthPassword("");
    } catch (err) {
      setAuthError(
        err instanceof Error ? err.message : "Erro ao autenticar."
      );
    } finally {
      setAuthLoading(false);
    }
  };

  const sizeRules = SIZE_CONFIG[entityType];

  const handleGarmentSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    const name = form.name.trim();
    const category = form.category.trim();
    const size = form.size.trim();
    const color = form.color.trim();
    const price = Number(form.price.replace(",", "."));
    const cover = form.cover.trim();

    if (name.length < 4) {
      setFormError("O nome deve ter pelo menos 4 caracteres.");
      return;
    }
    if (!category || !color) {
      setFormError("Informe a categoria e a cor.");
      return;
    }
    if (!size || size.length > sizeRules.maxLength) {
      setFormError(
        `O campo de tamanho/numeração deve ter até ${sizeRules.maxLength} caracteres.`
      );
      return;
    }
    if (!Number.isFinite(price) || price <= 0) {
      setFormError("O preço deve ser um número positivo.");
      return;
    }
    if (cover && !isSafeImageUrl(cover)) {
      setFormError("Informe uma URL válida (http/https) ou caminho /images/.");
      return;
    }

    setSaving(true);
    try {
      const payload = {
        name,
        category,
        size: entityType === "bolsas" ? size : size.toUpperCase(),
        color,
        price,
        ...(cover ? { cover } : {}),
      };

      if (editingId) {
        await updateByEntity(entityType, editingId, payload);
        showToast("Item atualizado com sucesso.");
      } else {
        await createByEntity(entityType, payload);
        showToast(`Item publicado em ${ENTITY_LABELS[entityType]}.`);
      }

      setForm(EMPTY_FORM);
      setEditingId(null);
      await loadCatalog(entityType);
    } catch (err) {
      if (err instanceof ApiError && err.errors?.length) {
        setFormError(err.errors.map((eItem) => eItem.mensagem).join(" "));
      } else {
        setFormError(
          err instanceof Error ? err.message : "Erro ao salvar item."
        );
      }
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = (item: CatalogItem) => {
    setEditingId(item.id);
    setFormError(null);
    setForm({
      name: item.name,
      category: item.category,
      size: item.size,
      color: item.color,
      price: String(item.price),
      cover: item.cover === PLACEHOLDER_GARMENT_IMAGE ? "" : item.cover,
    });
  };

  const handleDelete = async (id: string) => {
    try {
      await deleteByEntity(entityType, id);
      setConfirmDeleteId(null);
      if (editingId === id) {
        setEditingId(null);
        setForm(EMPTY_FORM);
      }
      showToast("Item removido do catálogo.");
      await loadCatalog(entityType);
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : "Não foi possível remover o item.",
        "error"
      );
    }
  };

  if (!isAuthenticated) {
    return (
      <div className="revest-fade-in mx-auto max-w-md px-5 py-16 md:py-24">
        <span className="text-[10px] uppercase tracking-[0.2em] text-[#8C867E]">
          Área do Cliente
        </span>
        <h1 className="editorial-heading mt-2 text-[28px] text-[#1C1B1A]">
          Conta Revest
        </h1>

        <div className="mt-8 flex gap-8 border-b border-[#8C867E]/25">
          <button
            type="button"
            onClick={() => {
              setAuthTab("login");
              setAuthError(null);
            }}
            className={`pb-3 text-[11px] uppercase tracking-[0.14em] transition-colors ${
              authTab === "login"
                ? "border-b border-[#4A3B32] text-[#1C1B1A]"
                : "text-[#8C867E] hover:text-[#1C1B1A]"
            }`}
          >
            Entrar
          </button>
          <button
            type="button"
            onClick={() => {
              setAuthTab("register");
              setAuthError(null);
            }}
            className={`pb-3 text-[11px] uppercase tracking-[0.14em] transition-colors ${
              authTab === "register"
                ? "border-b border-[#4A3B32] text-[#1C1B1A]"
                : "text-[#8C867E] hover:text-[#1C1B1A]"
            }`}
          >
            Criar conta
          </button>
        </div>

        <form onSubmit={handleAuthSubmit} className="mt-8 space-y-6">
          {authTab === "register" && (
            <div>
              <label
                htmlFor="auth-name"
                className="text-[10px] uppercase tracking-[0.14em] text-[#8C867E]"
              >
                Nome completo
              </label>
              <input
                id="auth-name"
                type="text"
                required
                value={authName}
                onChange={(e) => setAuthName(e.target.value)}
                className={INPUT_CLASS}
                placeholder="Seu nome"
              />
            </div>
          )}

          <div>
            <label
              htmlFor="auth-email"
              className="text-[10px] uppercase tracking-[0.14em] text-[#8C867E]"
            >
              E-mail
            </label>
            <input
              id="auth-email"
              type="email"
              required
              value={authEmail}
              onChange={(e) => setAuthEmail(e.target.value)}
              className={INPUT_CLASS}
              placeholder="voce@exemplo.com"
            />
          </div>

          <div>
            <label
              htmlFor="auth-password"
              className="text-[10px] uppercase tracking-[0.14em] text-[#8C867E]"
            >
              Senha
            </label>
            <input
              id="auth-password"
              type="password"
              required
              minLength={6}
              value={authPassword}
              onChange={(e) => setAuthPassword(e.target.value)}
              className={INPUT_CLASS}
              placeholder="Mínimo 6 caracteres"
            />
          </div>

          {authError && (
            <p
              role="alert"
              className="border border-[#4A3B32] bg-[#D8CFC2]/25 px-4 py-3 text-xs text-[#4A3B32]"
            >
              {authError}
            </p>
          )}

          <button
            type="submit"
            disabled={authLoading}
            className="w-full bg-[#1C1B1A] py-3.5 text-[11px] uppercase tracking-[0.18em] text-[#F5F2EC] transition-colors hover:bg-[#4A3B32] disabled:opacity-50"
          >
            {authLoading
              ? "Aguarde..."
              : authTab === "login"
                ? "Entrar"
                : "Criar conta"}
          </button>
        </form>
      </div>
    );
  }

  return (
    <div className="revest-fade-in mx-auto max-w-[1440px] px-5 pt-10 md:px-10 md:pt-14">
      <div className="flex flex-col items-start justify-between gap-4 border-b border-[#8C867E]/25 pb-6 sm:flex-row sm:items-end">
        <div>
          <span className="text-[10px] uppercase tracking-[0.2em] text-[#8C867E]">
            Área do Cliente
          </span>
          <h1 className="editorial-heading mt-2 text-[28px] text-[#1C1B1A]">
            {user?.name}
          </h1>
          <p className="mt-1 text-xs text-[#8C867E]">{user?.email}</p>
        </div>

        <button
          type="button"
          onClick={() => {
            logout();
            showToast("Sessão encerrada.");
          }}
          className="inline-flex items-center gap-2 border border-[#8C867E]/40 px-5 py-2.5 text-[11px] uppercase tracking-[0.14em] text-[#1C1B1A] transition-colors hover:border-[#1C1B1A]"
        >
          <LogOut className="h-3.5 w-3.5" strokeWidth={1.25} />
          Sair
        </button>
      </div>

      {/* Abas */}
      <div className="mt-6 flex gap-8 border-b border-[#8C867E]/25">
        <button
          type="button"
          onClick={() => setSearchParams({}, { replace: true })}
          className={`pb-3 text-[11px] uppercase tracking-[0.14em] transition-colors ${
            activeTab === "pedidos"
              ? "border-b border-[#4A3B32] text-[#1C1B1A]"
              : "text-[#8C867E] hover:text-[#1C1B1A]"
          }`}
        >
          Pedidos ({orders.length})
        </button>
        <button
          type="button"
          onClick={() => setSearchParams({ aba: "atelie" }, { replace: true })}
          className={`pb-3 text-[11px] uppercase tracking-[0.14em] transition-colors ${
            activeTab === "atelie"
              ? "border-b border-[#4A3B32] text-[#1C1B1A]"
              : "text-[#8C867E] hover:text-[#1C1B1A]"
          }`}
        >
          Ateliê · Gestão de Catálogo
        </button>
      </div>

      {/* Aba Pedidos */}
      {activeTab === "pedidos" && (
        <section className="mt-10">
          {orders.length === 0 ? (
            <div className="border border-[#8C867E]/25 bg-[#D8CFC2]/15 px-6 py-16 text-center">
              <p className="font-editorial text-2xl font-light text-[#1C1B1A]">
                Nenhum pedido registrado ainda.
              </p>
              <p className="mt-2 text-xs text-[#8C867E]">
                Seus pedidos concluídos no checkout aparecerão aqui.
              </p>
            </div>
          ) : (
            <div className="space-y-6">
              {orders.map((order) => (
                <article
                  key={order.id}
                  className="border border-[#8C867E]/25 bg-[#F5F2EC] p-6"
                >
                  <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#8C867E]/20 pb-4">
                    <div>
                      <p className="text-[11px] uppercase tracking-[0.14em] text-[#1C1B1A]">
                        Pedido {order.id}
                      </p>
                      <p className="mt-1 text-[11px] text-[#8C867E]">
                        {new Date(order.createdAt).toLocaleDateString("pt-BR")} ·{" "}
                        {order.paymentMethod === "pix" ? "Pix" : "Cartão"}
                      </p>
                    </div>
                    <div className="text-right">
                      <span className="inline-block border border-[#4A3B32]/40 px-2.5 py-1 text-[10px] uppercase tracking-[0.12em] text-[#4A3B32]">
                        {order.status === "confirmado"
                          ? "Confirmado"
                          : "Em preparação"}
                      </span>
                      <p className="mt-1.5 text-sm tabular-nums text-[#1C1B1A]">
                        {formatBRL(order.total)}
                      </p>
                    </div>
                  </div>
                  <ul className="mt-4 space-y-1.5 text-xs text-[#8C867E]">
                    {order.items.map((item) => (
                      <li
                        key={`${order.id}-${item.productId}-${item.size}`}
                        className="flex justify-between"
                      >
                        <span className="text-[#1C1B1A]">
                          {item.quantity}× {item.name} ({item.color} · {item.size})
                        </span>
                        <span className="tabular-nums">
                          {formatBRL(item.price * item.quantity)}
                        </span>
                      </li>
                    ))}
                  </ul>
                </article>
              ))}
            </div>
          )}
        </section>
      )}

      {/* Aba Ateliê — CRUD autenticado para Roupas, Calçados e Bolsas */}
      {activeTab === "atelie" && (
        <section className="mt-8">
          <div className="mb-8 flex flex-wrap gap-3">
            {ALL_ENTITY_TYPES.map((type) => (
              <button
                key={type}
                type="button"
                onClick={() => {
                  setEntityType(type);
                  setEditingId(null);
                  setConfirmDeleteId(null);
                  setForm(EMPTY_FORM);
                  setFormError(null);
                }}
                className={`border px-5 py-2 text-[11px] uppercase tracking-[0.14em] transition-colors ${
                  entityType === type
                    ? "border-[#1C1B1A] bg-[#1C1B1A] text-[#F5F2EC]"
                    : "border-[#8C867E]/35 text-[#1C1B1A] hover:border-[#1C1B1A]"
                }`}
              >
                {ENTITY_LABELS[type]}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 gap-12 lg:grid-cols-[1fr_1.45fr]">
            <form
              onSubmit={handleGarmentSubmit}
              className="border border-[#8C867E]/25 bg-[#D8CFC2]/15 p-6 lg:self-start"
            >
              <div className="flex items-center justify-between border-b border-[#8C867E]/25 pb-3">
                <h2 className="editorial-heading text-[15px] text-[#1C1B1A]">
                  {editingId
                    ? `Editar em ${ENTITY_LABELS[entityType]}`
                    : `Novo item em ${ENTITY_LABELS[entityType]}`}
                </h2>
                {editingId && (
                  <button
                    type="button"
                    onClick={() => {
                      setEditingId(null);
                      setForm(EMPTY_FORM);
                      setFormError(null);
                    }}
                    className="text-[10px] uppercase tracking-[0.12em] text-[#4A3B32] underline"
                  >
                    Cancelar edição
                  </button>
                )}
              </div>

              <div className="mt-6 space-y-5">
                <div>
                  <label className="text-[10px] uppercase tracking-[0.14em] text-[#8C867E]">
                    Nome *
                  </label>
                  <input
                    type="text"
                    required
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    className={INPUT_CLASS}
                    placeholder={
                      entityType === "calcados"
                        ? "Ex.: Mocassim em Couro Café"
                        : entityType === "bolsas"
                          ? "Ex.: Tote Arquitetônica em Couro"
                          : "Ex.: Sobretudo de Lã Double-Face"
                    }
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-[10px] uppercase tracking-[0.14em] text-[#8C867E]">
                      Categoria *
                    </label>
                    <input
                      type="text"
                      required
                      value={form.category}
                      onChange={(e) =>
                        setForm({ ...form, category: e.target.value })
                      }
                      className={INPUT_CLASS}
                      placeholder={
                        entityType === "calcados"
                          ? "Mocassins"
                          : entityType === "bolsas"
                            ? "Totes"
                            : "Alfaiataria"
                      }
                    />
                  </div>
                  <div>
                    <label className="text-[10px] uppercase tracking-[0.14em] text-[#8C867E]">
                      Cor *
                    </label>
                    <input
                      type="text"
                      required
                      value={form.color}
                      onChange={(e) =>
                        setForm({ ...form, color: e.target.value })
                      }
                      className={INPUT_CLASS}
                      placeholder="Bege Areia"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-[10px] uppercase tracking-[0.14em] text-[#8C867E]">
                      {sizeRules.label}
                    </label>
                    <input
                      type="text"
                      required
                      maxLength={sizeRules.maxLength}
                      value={form.size}
                      onChange={(e) =>
                        setForm({ ...form, size: e.target.value })
                      }
                      className={INPUT_CLASS}
                      placeholder={sizeRules.placeholder}
                    />
                  </div>
                  <div>
                    <label className="text-[10px] uppercase tracking-[0.14em] text-[#8C867E]">
                      Preço (R$) *
                    </label>
                    <input
                      type="number"
                      step="0.01"
                      min="0.01"
                      required
                      value={form.price}
                      onChange={(e) =>
                        setForm({ ...form, price: e.target.value })
                      }
                      className={INPUT_CLASS}
                      placeholder="1890"
                    />
                  </div>
                </div>

                <div>
                  <label className="text-[10px] uppercase tracking-[0.14em] text-[#8C867E]">
                    URL ou caminho /images/ da capa (opcional)
                  </label>
                  <input
                    type="text"
                    value={form.cover}
                    onChange={(e) =>
                      setForm({ ...form, cover: e.target.value })
                    }
                    className={INPUT_CLASS}
                    placeholder="https://... ou /images/..."
                  />
                </div>

                {formError && (
                  <p
                    role="alert"
                    className="border border-[#4A3B32] bg-[#F5F2EC] px-3 py-2.5 text-xs text-[#4A3B32]"
                  >
                    {formError}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex w-full items-center justify-center gap-2 bg-[#1C1B1A] py-3.5 text-[11px] uppercase tracking-[0.18em] text-[#F5F2EC] transition-colors hover:bg-[#4A3B32] disabled:opacity-50"
                >
                  <Plus className="h-3.5 w-3.5" strokeWidth={1.25} />
                  {saving
                    ? "Salvando..."
                    : editingId
                      ? "Salvar alterações"
                      : "Publicar item"}
                </button>
              </div>
            </form>

            <div>
              <h2 className="editorial-heading border-b border-[#8C867E]/25 pb-3 text-[15px] text-[#1C1B1A]">
                {ENTITY_LABELS[entityType]} ({catalog.length})
              </h2>

              {catalogLoading ? (
                <div className="mt-6 space-y-4">
                  {[0, 1, 2].map((i) => (
                    <div key={i} className="revest-skeleton h-20 w-full" />
                  ))}
                </div>
              ) : catalog.length === 0 ? (
                <p className="mt-8 text-xs text-[#8C867E]">
                  Nenhum item encontrado em {ENTITY_LABELS[entityType]}.
                </p>
              ) : (
                <ul className="divide-y divide-[#8C867E]/20">
                  {catalog.map((item) => (
                    <li
                      key={item.id}
                      className="flex flex-wrap items-center justify-between gap-4 py-4"
                    >
                      <div className="flex items-center gap-4">
                        <img
                          src={item.cover}
                          alt={item.name}
                          onError={(e) => {
                            e.currentTarget.src = PLACEHOLDER_GARMENT_IMAGE;
                          }}
                          className="h-16 w-12 shrink-0 bg-[#D8CFC2]/30 object-cover"
                        />
                        <div>
                          <p className="text-xs font-normal text-[#1C1B1A]">
                            {item.name}
                          </p>
                          <p className="mt-1 text-[11px] text-[#8C867E]">
                            {item.category} · {item.color} · {item.size} ·{" "}
                            {formatBRL(item.price)}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-3">
                        <button
                          type="button"
                          onClick={() => handleEdit(item)}
                          aria-label={`Editar ${item.name}`}
                          className="inline-flex h-8 w-8 items-center justify-center border border-[#8C867E]/30 text-[#1C1B1A] transition-colors hover:border-[#1C1B1A]"
                        >
                          <Pencil className="h-3.5 w-3.5" strokeWidth={1.25} />
                        </button>

                        {confirmDeleteId === item.id ? (
                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => void handleDelete(item.id)}
                              className="bg-[#1C1B1A] px-3 py-1.5 text-[10px] uppercase tracking-[0.1em] text-[#F5F2EC]"
                            >
                              Confirmar
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteId(null)}
                              className="border border-[#8C867E]/40 px-2.5 py-1.5 text-[10px] uppercase tracking-[0.1em] text-[#8C867E]"
                            >
                              Cancelar
                            </button>
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(item.id)}
                            aria-label={`Remover ${item.name}`}
                            className="inline-flex h-8 w-8 items-center justify-center border border-[#8C867E]/30 text-[#8C867E] transition-colors hover:border-[#4A3B32] hover:text-[#4A3B32]"
                          >
                            <Trash2 className="h-3.5 w-3.5" strokeWidth={1.25} />
                          </button>
                        )}
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
