import { renderHook, act } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import {
  CART_STORAGE_KEY,
  CartProvider,
  ORDERS_STORAGE_KEY,
  STANDARD_SHIPPING_FEE,
  useCart,
} from "../context/CartContext";
import type { Roupa } from "../types";

const samplePiece: Roupa = {
  id: "p1",
  name: "Suéter de Cashmere Off-White",
  category: "Malharia",
  size: "M",
  color: "Off-White",
  price: 900,
  cover: "/images/placeholder-garment.jpg",
};

const wrapper = ({ children }: { children: React.ReactNode }) => (
  <CartProvider>{children}</CartProvider>
);

describe("CartContext", () => {
  it("adiciona, agrupa quantidades, calcula frete e persiste em localStorage", () => {
    const { result } = renderHook(() => useCart(), { wrapper });

    act(() => {
      result.current.addItem(samplePiece, "M", true);
    });

    expect(result.current.isOpen).toBe(true);
    expect(result.current.itemCount).toBe(1);
    expect(result.current.subtotal).toBe(900);
    expect(result.current.shippingFee).toBe(STANDARD_SHIPPING_FEE);
    expect(result.current.total).toBe(945);

    // Adiciona novamente a mesma peça/tamanho → soma quantidade e ativa frete grátis (>= R$ 1.200)
    act(() => {
      result.current.addItem(samplePiece, "M", false);
    });

    expect(result.current.itemCount).toBe(2);
    expect(result.current.subtotal).toBe(1800);
    expect(result.current.shippingFee).toBe(0);
    expect(result.current.total).toBe(1800);

    const saved = JSON.parse(
      window.localStorage.getItem(CART_STORAGE_KEY) ?? "[]"
    );
    expect(saved).toHaveLength(1);
    expect(saved[0].quantity).toBe(2);

    act(() => {
      result.current.updateQuantity("p1", "M", -2);
    });

    expect(result.current.items).toHaveLength(0);
    expect(result.current.shippingFee).toBe(0);
  });

  it("cria pedido no checkout, salva histórico e limpa a sacola", () => {
    const { result } = renderHook(() => useCart(), { wrapper });

    act(() => {
      result.current.addItem(samplePiece, "G", false);
    });

    let createdOrderId = "";
    act(() => {
      const order = result.current.placeOrder({
        paymentMethod: "pix",
        shipping: {
          fullName: "Helena Costa",
          email: "helena@exemplo.com",
          phone: "11999999999",
          cep: "01310-100",
          street: "Av. Paulista",
          number: "1000",
          neighborhood: "Bela Vista",
          city: "São Paulo",
          state: "SP",
        },
      });
      createdOrderId = order.id;
    });

    expect(createdOrderId).toMatch(/^RV-\d{6}$/);
    expect(result.current.items).toHaveLength(0);
    expect(result.current.orders).toHaveLength(1);
    expect(result.current.orders[0].total).toBe(945);

    const persistedOrders = JSON.parse(
      window.localStorage.getItem(ORDERS_STORAGE_KEY) ?? "[]"
    );
    expect(persistedOrders).toHaveLength(1);
  });
});
