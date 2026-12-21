import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { ProductDetailPage } from "../pages/ProductDetailPage";
import { ToastProvider } from "../context/ToastContext";
import { CartProvider } from "../context/CartContext";
import { CartDrawer } from "../components/cart/CartDrawer";
import * as catalogService from "../services/catalogService";
import type { CatalogItem } from "../types";

const sampleCalcado: CatalogItem = {
  id: "cal-1",
  entityType: "calcados",
  name: "Mocassim em Couro Italiano Café",
  category: "Mocassins",
  size: "38",
  color: "Marrom Café",
  price: 1690,
  cover: "/images/prod-calcado-mocassim.jpg",
};

describe("ProductDetailPage", () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it("exibe detalhes de calçado, acordeão específico de numeração e adiciona à sacola", async () => {
    vi.spyOn(catalogService, "getByEntityAndId").mockResolvedValue(sampleCalcado);
    vi.spyOn(catalogService, "listByEntity").mockResolvedValue([sampleCalcado]);
    const user = userEvent.setup();

    render(
      <MemoryRouter initialEntries={["/produto/calcados/cal-1"]}>
        <ToastProvider>
          <CartProvider>
            <Routes>
              <Route path="/produto/:tipo/:id" element={<ProductDetailPage />} />
            </Routes>
            <CartDrawer />
          </CartProvider>
        </ToastProvider>
      </MemoryRouter>
    );

    expect(
      await screen.findByRole("heading", {
        name: "Mocassim em Couro Italiano Café",
      })
    ).toBeInTheDocument();

    const numeracaoBtn = screen.getByRole("button", {
      name: "Numeração e Caimento",
    });
    expect(numeracaoBtn).toHaveAttribute("aria-expanded", "false");
    await user.click(numeracaoBtn);
    expect(numeracaoBtn).toHaveAttribute("aria-expanded", "true");
    expect(
      screen.getByText(/numeração brasileira/i)
    ).toBeInTheDocument();

    await user.click(
      screen.getByRole("button", { name: /adicionar à sacola/i })
    );
    expect(
      await screen.findByRole("dialog", { name: "Sacola de compras" })
    ).toBeInTheDocument();
  });
});
