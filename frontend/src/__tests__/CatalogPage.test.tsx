import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { CatalogPage } from "../pages/CatalogPage";
import * as roupasService from "../services/roupasService";
import type { Roupa } from "../types";

const mockProducts: Roupa[] = [
  {
    id: "1",
    name: "Sobretudo de Lã Double-Face",
    category: "Alfaiataria",
    size: "M",
    color: "Areia",
    price: 3890,
    cover: "/images/placeholder-garment.jpg",
  },
  {
    id: "2",
    name: "Calça de Alfaiataria em Linho",
    category: "Essenciais",
    size: "P",
    color: "Off-White",
    price: 1250,
    cover: "/images/placeholder-garment.jpg",
  },
  {
    id: "3",
    name: "Suéter de Cashmere",
    category: "Malharia",
    size: "G",
    color: "Café",
    price: 2400,
    cover: "/images/placeholder-garment.jpg",
  },
];

describe("CatalogPage", () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it("renderiza peças reais da API e filtra/ordena corretamente", async () => {
    vi.spyOn(roupasService, "listRoupas").mockResolvedValue(mockProducts);
    const user = userEvent.setup();

    render(
      <MemoryRouter initialEntries={["/colecao"]}>
        <CatalogPage />
      </MemoryRouter>
    );

    expect(
      await screen.findByText("Sobretudo de Lã Double-Face")
    ).toBeInTheDocument();
    expect(screen.getByText("Calça de Alfaiataria em Linho")).toBeInTheDocument();
    expect(screen.getByText("Suéter de Cashmere")).toBeInTheDocument();

    // Filtra por categoria Malharia
    await user.selectOptions(
      screen.getByLabelText("Filtrar por categoria"),
      "Malharia"
    );

    await waitFor(() => {
      expect(
        screen.queryByText("Sobretudo de Lã Double-Face")
      ).not.toBeInTheDocument();
    });
    expect(screen.getByText("Suéter de Cashmere")).toBeInTheDocument();

    // Limpa filtros e ordena por menor preço
    await user.click(screen.getByRole("button", { name: /limpar/i }));
    await user.selectOptions(
      screen.getByLabelText("Ordenar por"),
      "price_asc"
    );

    const titles = screen.getAllByRole("heading", { level: 3 });
    expect(titles.map((el) => el.textContent)).toEqual([
      "Calça de Alfaiataria em Linho",
      "Suéter de Cashmere",
      "Sobretudo de Lã Double-Face",
    ]);
  });

  it("exibe estado vazio editorial quando a API retorna lista vazia", async () => {
    vi.spyOn(roupasService, "listRoupas").mockResolvedValue([]);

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
      .spyOn(roupasService, "listRoupas")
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
