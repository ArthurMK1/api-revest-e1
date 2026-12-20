import { useState } from "react";
import { Link } from "react-router-dom";
import { Check } from "lucide-react";
import type { Order, PaymentMethod } from "../types";
import { useCart } from "../context/CartContext";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import { formatBRL, PLACEHOLDER_GARMENT_IMAGE } from "../utils/format";

export function CheckoutPage() {
  const { items, subtotal, shippingFee, total, placeOrder } = useCart();
  const { user } = useAuth();
  const { showToast } = useToast();

  const [confirmedOrder, setConfirmedOrder] = useState<Order | null>(null);
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("pix");
  const [formError, setFormError] = useState<string | null>(null);

  const [fullName, setFullName] = useState(user?.name ?? "");
  const [email, setEmail] = useState(user?.email ?? "");
  const [phone, setPhone] = useState("");
  const [cep, setCep] = useState("");
  const [street, setStreet] = useState("");
  const [number, setNumber] = useState("");
  const [complement, setComplement] = useState("");
  const [neighborhood, setNeighborhood] = useState("");
  const [city, setCity] = useState("");
  const [stateUf, setStateUf] = useState("");
  const [cardLastFour, setCardLastFour] = useState("");

  if (confirmedOrder) {
    return (
      <div className="revest-fade-in mx-auto max-w-2xl px-5 py-20 text-center md:py-28">
        <div className="mx-auto flex h-12 w-12 items-center justify-center border border-[#4A3B32] text-[#4A3B32]">
          <Check className="h-5 w-5" strokeWidth={1.25} />
        </div>
        <span className="mt-6 block text-[11px] uppercase tracking-[0.2em] text-[#8C867E]">
          Pedido {confirmedOrder.id}
        </span>
        <h1 className="editorial-display mt-3 text-[36px] text-[#1C1B1A]">
          Agradecemos pela escolha.
        </h1>
        <p className="mx-auto mt-4 max-w-md text-xs leading-relaxed text-[#8C867E]">
          Seu pedido foi registrado no fluxo demonstrativo de checkout com total
          de {formatBRL(confirmedOrder.total)}. O histórico está disponível em
          sua conta.
        </p>

        <div className="mt-10 border-y border-[#8C867E]/25 py-6 text-left text-xs">
          {confirmedOrder.items.map((item) => (
            <div
              key={`${item.productId}-${item.size}`}
              className="flex justify-between py-1.5"
            >
              <span className="text-[#1C1B1A]">
                {item.quantity}× {item.name} ({item.size})
              </span>
              <span className="tabular-nums text-[#8C867E]">
                {formatBRL(item.price * item.quantity)}
              </span>
            </div>
          ))}
        </div>

        <div className="mt-10 flex flex-col justify-center gap-3 sm:flex-row">
          <Link
            to="/conta"
            className="border border-[#1C1B1A] bg-[#1C1B1A] px-8 py-3 text-[11px] uppercase tracking-[0.16em] text-[#F5F2EC] transition-colors hover:bg-[#4A3B32]"
          >
            Ver meus pedidos
          </Link>
          <Link
            to="/colecao"
            className="border border-[#1C1B1A] px-8 py-3 text-[11px] uppercase tracking-[0.16em] text-[#1C1B1A] transition-colors hover:bg-[#D8CFC2]/30"
          >
            Voltar à coleção
          </Link>
        </div>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="mx-auto max-w-xl px-5 py-24 text-center">
        <h1 className="editorial-display text-[32px] text-[#1C1B1A]">
          Sua sacola está vazia.
        </h1>
        <p className="mt-3 text-xs text-[#8C867E]">
          Adicione peças ao pedido antes de prosseguir para o checkout.
        </p>
        <Link
          to="/colecao"
          className="mt-8 inline-block border border-[#1C1B1A] px-8 py-3 text-[11px] uppercase tracking-[0.16em] text-[#1C1B1A] transition-colors hover:bg-[#1C1B1A] hover:text-[#F5F2EC]"
        >
          Explorar coleção
        </Link>
      </div>
    );
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (
      !fullName.trim() ||
      !email.trim() ||
      !cep.trim() ||
      !street.trim() ||
      !number.trim() ||
      !city.trim() ||
      !stateUf.trim()
    ) {
      setFormError("Preencha todos os campos obrigatórios de entrega.");
      return;
    }

    if (paymentMethod === "card" && cardLastFour.replace(/\D/g, "").length < 4) {
      setFormError("Informe os 4 últimos dígitos do cartão (simulação).");
      return;
    }

    const order = placeOrder({
      userId: user?.id,
      paymentMethod,
      shipping: {
        fullName: fullName.trim(),
        email: email.trim(),
        phone: phone.trim(),
        cep: cep.trim(),
        street: street.trim(),
        number: number.trim(),
        complement: complement.trim() || undefined,
        neighborhood: neighborhood.trim(),
        city: city.trim(),
        state: stateUf.trim().toUpperCase(),
      },
    });

    setConfirmedOrder(order);
    showToast(`Pedido ${order.id} confirmado.`);
  };

  const inputClass =
    "w-full border-b border-[#8C867E]/45 bg-transparent py-2.5 text-sm text-[#1C1B1A] placeholder:text-[#8C867E]/70 focus:border-[#1C1B1A] focus:outline-none";

  return (
    <div className="revest-fade-in mx-auto max-w-[1440px] px-5 pt-10 md:px-10 md:pt-14">
      <span className="text-[10px] uppercase tracking-[0.2em] text-[#8C867E]">
        Finalização
      </span>
      <h1 className="editorial-heading mt-2 text-[28px] text-[#1C1B1A] md:text-[34px]">
        Checkout
      </h1>

      <div className="mt-10 grid grid-cols-1 gap-12 lg:grid-cols-[1.45fr_1fr] lg:gap-16">
        <form onSubmit={handleSubmit} className="space-y-10" noValidate>
          {/* Dados de contato */}
          <section>
            <h2 className="editorial-heading border-b border-[#8C867E]/25 pb-3 text-[15px] text-[#1C1B1A]">
              1. Contato
            </h2>
            <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label className="text-[10px] uppercase tracking-[0.14em] text-[#8C867E]">
                  Nome completo *
                </label>
                <input
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className={inputClass}
                  placeholder="Como deve constar na entrega"
                />
              </div>
              <div>
                <label className="text-[10px] uppercase tracking-[0.14em] text-[#8C867E]">
                  E-mail *
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className={inputClass}
                  placeholder="voce@exemplo.com"
                />
              </div>
              <div>
                <label className="text-[10px] uppercase tracking-[0.14em] text-[#8C867E]">
                  Telefone
                </label>
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className={inputClass}
                  placeholder="(11) 99999-9999"
                />
              </div>
            </div>
          </section>

          {/* Endereço */}
          <section>
            <h2 className="editorial-heading border-b border-[#8C867E]/25 pb-3 text-[15px] text-[#1C1B1A]">
              2. Entrega
            </h2>
            <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-6">
              <div className="sm:col-span-2">
                <label className="text-[10px] uppercase tracking-[0.14em] text-[#8C867E]">
                  CEP *
                </label>
                <input
                  type="text"
                  required
                  value={cep}
                  onChange={(e) => setCep(e.target.value)}
                  className={inputClass}
                  placeholder="00000-000"
                />
              </div>
              <div className="sm:col-span-4">
                <label className="text-[10px] uppercase tracking-[0.14em] text-[#8C867E]">
                  Logradouro *
                </label>
                <input
                  type="text"
                  required
                  value={street}
                  onChange={(e) => setStreet(e.target.value)}
                  className={inputClass}
                  placeholder="Rua, Avenida ou Alameda"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="text-[10px] uppercase tracking-[0.14em] text-[#8C867E]">
                  Número *
                </label>
                <input
                  type="text"
                  required
                  value={number}
                  onChange={(e) => setNumber(e.target.value)}
                  className={inputClass}
                />
              </div>
              <div className="sm:col-span-2">
                <label className="text-[10px] uppercase tracking-[0.14em] text-[#8C867E]">
                  Complemento
                </label>
                <input
                  type="text"
                  value={complement}
                  onChange={(e) => setComplement(e.target.value)}
                  className={inputClass}
                  placeholder="Apto, bloco..."
                />
              </div>
              <div className="sm:col-span-2">
                <label className="text-[10px] uppercase tracking-[0.14em] text-[#8C867E]">
                  Bairro
                </label>
                <input
                  type="text"
                  value={neighborhood}
                  onChange={(e) => setNeighborhood(e.target.value)}
                  className={inputClass}
                />
              </div>
              <div className="sm:col-span-4">
                <label className="text-[10px] uppercase tracking-[0.14em] text-[#8C867E]">
                  Cidade *
                </label>
                <input
                  type="text"
                  required
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  className={inputClass}
                />
              </div>
              <div className="sm:col-span-2">
                <label className="text-[10px] uppercase tracking-[0.14em] text-[#8C867E]">
                  UF *
                </label>
                <input
                  type="text"
                  required
                  maxLength={2}
                  value={stateUf}
                  onChange={(e) => setStateUf(e.target.value.toUpperCase())}
                  className={inputClass}
                  placeholder="SP"
                />
              </div>
            </div>
          </section>

          {/* Pagamento */}
          <section>
            <h2 className="editorial-heading border-b border-[#8C867E]/25 pb-3 text-[15px] text-[#1C1B1A]">
              3. Pagamento
            </h2>
            <p className="mt-3 text-[11px] text-[#8C867E]">
              Ambiente demonstrativo: nenhuma cobrança real será efetuada.
            </p>

            <div className="mt-5 grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setPaymentMethod("pix")}
                className={`border py-3.5 text-[11px] uppercase tracking-[0.14em] transition-colors ${
                  paymentMethod === "pix"
                    ? "border-[#1C1B1A] bg-[#1C1B1A] text-[#F5F2EC]"
                    : "border-[#8C867E]/35 text-[#1C1B1A] hover:border-[#1C1B1A]"
                }`}
              >
                Pix
              </button>
              <button
                type="button"
                onClick={() => setPaymentMethod("card")}
                className={`border py-3.5 text-[11px] uppercase tracking-[0.14em] transition-colors ${
                  paymentMethod === "card"
                    ? "border-[#1C1B1A] bg-[#1C1B1A] text-[#F5F2EC]"
                    : "border-[#8C867E]/35 text-[#1C1B1A] hover:border-[#1C1B1A]"
                }`}
              >
                Cartão
              </button>
            </div>

            {paymentMethod === "card" && (
              <div className="mt-5 max-w-xs">
                <label className="text-[10px] uppercase tracking-[0.14em] text-[#8C867E]">
                  Últimos 4 dígitos (simulação) *
                </label>
                <input
                  type="text"
                  maxLength={4}
                  value={cardLastFour}
                  onChange={(e) =>
                    setCardLastFour(e.target.value.replace(/\D/g, ""))
                  }
                  className={inputClass}
                  placeholder="4242"
                />
              </div>
            )}
          </section>

          {formError && (
            <p
              role="alert"
              className="border border-[#4A3B32] bg-[#D8CFC2]/25 px-4 py-3 text-xs text-[#4A3B32]"
            >
              {formError}
            </p>
          )}

          <button
            type="submit"
            className="w-full bg-[#1C1B1A] py-4 text-[11px] uppercase tracking-[0.18em] text-[#F5F2EC] transition-colors hover:bg-[#4A3B32]"
          >
            Confirmar pedido — {formatBRL(total)}
          </button>
        </form>

        {/* Resumo lateral */}
        <aside className="border border-[#8C867E]/25 bg-[#D8CFC2]/15 p-6 lg:sticky lg:top-28 lg:self-start lg:p-8">
          <h2 className="editorial-heading text-[15px] text-[#1C1B1A]">
            Resumo da Sacola
          </h2>

          <ul className="mt-6 divide-y divide-[#8C867E]/20">
            {items.map((item) => (
              <li
                key={`${item.productId}-${item.size}`}
                className="flex gap-4 py-4 first:pt-0"
              >
                <img
                  src={item.cover}
                  alt={item.name}
                  onError={(e) => {
                    e.currentTarget.src = PLACEHOLDER_GARMENT_IMAGE;
                  }}
                  className="h-20 w-15 shrink-0 bg-[#D8CFC2]/30 object-cover"
                />
                <div className="flex flex-1 flex-col justify-between text-xs">
                  <div>
                    <p className="text-[#1C1B1A]">{item.name}</p>
                    <p className="mt-0.5 text-[11px] text-[#8C867E]">
                      {item.color} · {item.size} · Qtd. {item.quantity}
                    </p>
                  </div>
                  <p className="tabular-nums text-[#1C1B1A]">
                    {formatBRL(item.price * item.quantity)}
                  </p>
                </div>
              </li>
            ))}
          </ul>

          <div className="mt-6 space-y-2.5 border-t border-[#8C867E]/25 pt-5 text-xs">
            <div className="flex justify-between text-[#8C867E]">
              <span>Subtotal</span>
              <span className="tabular-nums text-[#1C1B1A]">
                {formatBRL(subtotal)}
              </span>
            </div>
            <div className="flex justify-between text-[#8C867E]">
              <span>Envio</span>
              <span className="tabular-nums text-[#1C1B1A]">
                {shippingFee === 0 ? "Cortesia" : formatBRL(shippingFee)}
              </span>
            </div>
            <div className="flex justify-between border-t border-[#8C867E]/25 pt-3 text-sm font-normal text-[#1C1B1A]">
              <span>Total</span>
              <span className="tabular-nums">{formatBRL(total)}</span>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
