import { useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Minus, Plus, Trash2, X } from "lucide-react";
import {
  FREE_SHIPPING_THRESHOLD,
  useCart,
} from "../../context/CartContext";
import { formatBRL, PLACEHOLDER_GARMENT_IMAGE } from "../../utils/format";

export function CartDrawer() {
  const {
    items,
    isOpen,
    itemCount,
    subtotal,
    shippingFee,
    closeDrawer,
    updateQuantity,
    removeItem,
  } = useCart();
  const navigate = useNavigate();

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeDrawer();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isOpen, closeDrawer]);

  if (!isOpen) return null;

  const remainingForFreeShipping = Math.max(
    0,
    FREE_SHIPPING_THRESHOLD - subtotal
  );
  const progress = Math.min(100, (subtotal / FREE_SHIPPING_THRESHOLD) * 100);

  return (
    <div
      className="fixed inset-0 z-[75] flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-label="Sacola de compras"
    >
      <div
        className="fixed inset-0 bg-[#1C1B1A]/35 transition-opacity"
        onClick={closeDrawer}
      />

      <aside className="revest-slide-right relative z-10 flex h-full w-full max-w-md flex-col border-l border-[#8C867E]/35 bg-[#F5F2EC]">
        {/* Topo */}
        <div className="flex items-center justify-between border-b border-[#8C867E]/25 px-6 py-5 md:px-8">
          <div className="flex items-baseline gap-2.5">
            <h2 className="editorial-heading text-[16px] text-[#1C1B1A]">
              Sacola
            </h2>
            <span className="text-[11px] tracking-[0.06em] text-[#8C867E]">
              ({itemCount} {itemCount === 1 ? "peça" : "peças"})
            </span>
          </div>
          <button
            type="button"
            onClick={closeDrawer}
            aria-label="Fechar sacola"
            className="inline-flex h-8 w-8 items-center justify-center text-[#1C1B1A] transition-colors hover:text-[#4A3B32]"
          >
            <X className="h-4 w-4" strokeWidth={1.25} />
          </button>
        </div>

        {/* Cortesia de frete */}
        {items.length > 0 && (
          <div className="border-b border-[#8C867E]/20 bg-[#D8CFC2]/20 px-6 py-3 md:px-8">
            <p className="text-[11px] tracking-[0.04em] text-[#4A3B32]">
              {remainingForFreeShipping === 0
                ? "Envio cortesia ativado para este pedido."
                : `Faltam ${formatBRL(
                    remainingForFreeShipping
                  )} para envio cortesia.`}
            </p>
            <div className="mt-2 h-[1px] w-full bg-[#8C867E]/25">
              <div
                className="h-full bg-[#4A3B32] transition-all duration-500"
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>
        )}

        {/* Itens */}
        <div className="flex-1 overflow-y-auto px-6 py-6 md:px-8">
          {items.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center text-center">
              <p className="font-editorial text-2xl font-light text-[#1C1B1A]">
                Sua sacola está vazia.
              </p>
              <p className="mt-2 max-w-[240px] text-xs leading-relaxed text-[#8C867E]">
                Explore peças essenciais e atemporais confeccionadas com matéria
                nobre.
              </p>
              <Link
                to="/colecao"
                onClick={closeDrawer}
                className="mt-8 border border-[#1C1B1A] px-8 py-3 text-[11px] uppercase tracking-[0.16em] text-[#1C1B1A] transition-colors hover:bg-[#1C1B1A] hover:text-[#F5F2EC]"
              >
                Explorar coleção
              </Link>
            </div>
          ) : (
            <ul className="divide-y divide-[#8C867E]/20">
              {items.map((item) => (
                <li
                  key={`${item.productId}-${item.size}`}
                  className="flex gap-4 py-5 first:pt-0"
                >
                  <Link
                    to={`/produto/${item.entityType ?? "roupas"}/${encodeURIComponent(
                      item.productId
                    )}`}
                    onClick={closeDrawer}
                    className="h-28 w-21 shrink-0 overflow-hidden bg-[#D8CFC2]/30"
                  >
                    <img
                      src={item.cover}
                      alt={item.name}
                      onError={(e) => {
                        e.currentTarget.src = PLACEHOLDER_GARMENT_IMAGE;
                      }}
                      className="h-full w-full object-cover"
                    />
                  </Link>

                  <div className="flex flex-1 flex-col justify-between">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <Link
                          to={`/produto/${item.entityType ?? "roupas"}/${encodeURIComponent(
                            item.productId
                          )}`}
                          onClick={closeDrawer}
                          className="text-xs font-normal tracking-[0.02em] text-[#1C1B1A] hover:text-[#4A3B32]"
                        >
                          {item.name}
                        </Link>
                        <p className="mt-1 text-[11px] text-[#8C867E]">
                          {item.color} · Tam. {item.size}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => removeItem(item.productId, item.size)}
                        aria-label={`Remover ${item.name}`}
                        className="text-[#8C867E] transition-colors hover:text-[#1C1B1A]"
                      >
                        <Trash2 className="h-3.5 w-3.5" strokeWidth={1.25} />
                      </button>
                    </div>

                    <div className="mt-4 flex items-center justify-between">
                      <div className="inline-flex items-center border border-[#8C867E]/35">
                        <button
                          type="button"
                          onClick={() =>
                            updateQuantity(item.productId, item.size, -1)
                          }
                          aria-label="Diminuir quantidade"
                          className="inline-flex h-7 w-7 items-center justify-center text-[#1C1B1A] transition-colors hover:bg-[#D8CFC2]/40"
                        >
                          <Minus className="h-3 w-3" strokeWidth={1.25} />
                        </button>
                        <span className="min-w-7 text-center text-[11px] tabular-nums text-[#1C1B1A]">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            updateQuantity(item.productId, item.size, 1)
                          }
                          aria-label="Aumentar quantidade"
                          className="inline-flex h-7 w-7 items-center justify-center text-[#1C1B1A] transition-colors hover:bg-[#D8CFC2]/40"
                        >
                          <Plus className="h-3 w-3" strokeWidth={1.25} />
                        </button>
                      </div>

                      <span className="text-xs font-normal tabular-nums text-[#1C1B1A]">
                        {formatBRL(item.price * item.quantity)}
                      </span>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Rodapé com subtotal e CTA */}
        {items.length > 0 && (
          <div className="border-t border-[#8C867E]/25 px-6 py-6 md:px-8">
            <div className="space-y-2 text-xs">
              <div className="flex items-center justify-between text-[#8C867E]">
                <span>Subtotal</span>
                <span className="tabular-nums text-[#1C1B1A]">
                  {formatBRL(subtotal)}
                </span>
              </div>
              <div className="flex items-center justify-between text-[#8C867E]">
                <span>Envio estimado</span>
                <span className="tabular-nums text-[#1C1B1A]">
                  {shippingFee === 0 ? "Cortesia" : formatBRL(shippingFee)}
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={() => {
                closeDrawer();
                navigate("/checkout");
              }}
              className="mt-5 w-full bg-[#1C1B1A] py-3.5 text-[11px] font-normal uppercase tracking-[0.18em] text-[#F5F2EC] transition-colors hover:bg-[#4A3B32]"
            >
              Finalizar compra
            </button>
            <button
              type="button"
              onClick={closeDrawer}
              className="mt-3 w-full py-2 text-[11px] uppercase tracking-[0.14em] text-[#8C867E] transition-colors hover:text-[#1C1B1A]"
            >
              Continuar explorando
            </button>
          </div>
        )}
      </aside>
    </div>
  );
}
