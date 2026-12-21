import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { CatalogPage } from "../pages/CatalogPage";
import * as catalogService from "../services/catalogService";
import type { CatalogItem } from "../types";

const mockProducts: CatalogItem[] = [
  {
    id: "1",
    entityType: "roupas",
    name: "Sobretudo de Lã Double-Face",
    category: "Alfaiataria",
    size: "M",
    color: "Areia",
    price: 3890,
    cover: "/images/prod-roupa-alfaiataria.jpg",
  },
  {
    id: "2",
    entityType: "calcados",
    name: "Mocassim em Couro Italiano Café",
    category: "Mocassins",
    size: "37",
    color: "Marrom Café",
    price: 1690,
    cover: "/images/prod-calcado-mocassim.jpg",
  },
  {
    id: "3",
    entityType: "bolsas",
    name: "Tote Arquitetônica em Couro",
    category: "Totes",
    size: "G",
    color: "Bege Areia",
    price: 3290,
    cover: "/images/prod-bolsa-tote.jpg",
  },
];

describe("CatalogPage", () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it("renderiza roupas, calçados e bolsas da API e filtra/ordena corretamente", async () => {
    vi.spyOn(catalogService, "listAllCatalog").mockResolvedValue(mockProducts);
    const user = userEvent.setup();

    render(
      <MemoryRouter initialEntries={["/colecao"]}>
        <CatalogPage />
      </MemoryRouter>
    );

    expect(
      await screen.findByText("Sobretudo de Lã Double-Face")
    ).toBeInTheDocument();
    expect(
      screen.getByText("Mocassim em Couro Italiano Café")
    ).toBeInTheDocument();
    expect(
      screen.getByText("Tote Arquitetônica em Couro")
    ).toBeInTheDocument();

    // Filtra por linha Bolsas
    await user.selectOptions(
      screen.getByLabelText("Filtrar por linha"),
      "bolsas"
    );

    await waitFor(() => {
      expect(
        screen.queryByText("Sobretudo de Lã Double-Face")
      ).not.toBeInTheDocument();
    });
    expect(
      screen.getByText("Tote Arquitetônica em Couro")
    ).toBeInTheDocument();

    // Limpa filtros e ordena por menor preço
    await user.click(screen.getByRole("button", { name: /limpar/i }));
    await user.selectOptions(
      screen.getByLabelText("Ordenar por"),
      "price_asc"
    );

    const titles = screen.getAllByRole("heading", { level: 3 });
    expect(titles.map((el) => el.textContent)).toEqual([
      "Mocassim em Couro Italiano Café",
      "Tote Arquitetônica em Couro",
      "Sobretudo de Lã Double-Face",
    ]);
  });

  it("exibe estado vazio editorial quando a API retorna lista vazia", async () => {
    vi.spyOn(catalogService, "listAllCatalog").mockResolvedValue([]);

    render(
      <MemoryRouter initialEntries={["/colecao"]}>
        <CatalogPage />
      </MemoryRouter>
    );

    expect(
      await screen.findByText("Nenhuma peça publicada no catálogo.")
    ).toBeInTheDocument();
  });

  it("exibe erro e permite tentar novamente quando a API falha", async () => {
    const spy = vi
      .spyOn(catalogService, "listAllCatalog")
      .mockRejectedValueOnce(new Error("Falha de rede."))
      .mockResolvedValueOnce(mockProducts);
    const user = userEvent.setup();

    render(
      <MemoryRouter initialEntries={["/colecao"]}>
        <CatalogPage />
      </MemoryRouter>
    );

    expect(
      await screen.findByText("Não foi possível acessar o catálogo.")
    ).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: /tentar novamente/i }));

    expect(
      await screen.findByText("Sobretudo de Lã Double-Face")
    ).toBeInTheDocument();
    expect(spy).toHaveBeenCalledTimes(2);
  });
});
