import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { ProductDetailPage } from "../pages/ProductDetailPage";
import { ToastProvider } from "../context/ToastContext";
import { CartProvider } from "../context/CartContext";
import { CartDrawer } from "../components/cart/CartDrawer";
import * as roupasService from "../services/roupasService";
import type { Roupa } from "../types";

const productM: Roupa = {
  id: "prod-1",
  name: "Blazer Estruturado em Lã",
  category: "Alfaiataria",
  size: "M",
  color: "Areia",
  price: 2290,
  cover: "/images/placeholder-garment.jpg",
};

describe("ProductDetailPage", () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it("exibe detalhes da peça, alterna acordeões e adiciona à sacola", async () => {
    vi.spyOn(roupasService, "getRoupaById").mockResolvedValue(productM);
    vi.spyOn(roupasService, "listRoupas").mockResolvedValue([productM]);
    const user = userEvent.setup();

    render(
      <MemoryRouter initialEntries={["/produto/prod-1"]}>
        <ToastProvider>
          <CartProvider>
            <Routes>
              <Route path="/produto/:id" element={<ProductDetailPage />} />
            </Routes>
            <CartDrawer />
          </CartProvider>
        </ToastProvider>
      </MemoryRouter>
    );

    expect(
      await screen.findByRole("heading", { name: "Blazer Estruturado em Lã" })
    ).toBeInTheDocument();

    // Acordeão Composição inicia fechado e abre ao clicar
    const composicaoBtn = screen.getByRole("button", { name: "Composição" });
    expect(composicaoBtn).toHaveAttribute("aria-expanded", "false");
    await user.click(composicaoBtn);
    expect(composicaoBtn).toHaveAttribute("aria-expanded", "true");
    expect(
      screen.getByText(/Lã virgem penteada/i)
    ).toBeInTheDocument();

    // Adiciona à sacola e abre o Drawer lateral
    await user.click(
      screen.getByRole("button", { name: /adicionar à sacola/i })
    );
    expect(
      await screen.findByRole("dialog", { name: "Sacola de compras" })
    ).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: /finalizar compra/i })
    ).toBeInTheDocument();
  });
});
