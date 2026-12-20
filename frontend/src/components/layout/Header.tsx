import { Link, useLocation } from "react-router-dom";
import { Menu, Search, ShoppingBag, User } from "lucide-react";
import { Wordmark } from "../brand/Wordmark";
import { useCart } from "../../context/CartContext";
import { useAuth } from "../../context/AuthContext";
import { normalizeText } from "../../utils/format";

export const HEADER_NAV_ITEMS = [
  { label: "NOVIDADES", to: "/colecao", matchCategory: null },
  { label: "COLEÇÕES", to: "/colecao?ver=todos", matchCategory: null },
  {
    label: "ALFAIATARIA",
    to: "/colecao?categoria=Alfaiataria",
    matchCategory: "alfaiataria",
  },
  {
    label: "MALHARIA",
    to: "/colecao?categoria=Malharia",
    matchCategory: "malharia",
  },
  {
    label: "ESSENCIAIS",
    to: "/colecao?categoria=Essenciais",
    matchCategory: "essenciais",
  },
  { label: "SOBRE", to: "/sobre", matchCategory: null },
] as const;

interface HeaderProps {
  onOpenMenu: () => void;
  onOpenSearch: () => void;
}

export function Header({ onOpenMenu, onOpenSearch }: HeaderProps) {
  const { itemCount, openDrawer } = useCart();
  const { isAuthenticated } = useAuth();
  const location = useLocation();
  const params = new URLSearchParams(location.search);
  const currentCat = normalizeText(params.get("categoria") ?? "");

  const isNavActive = (item: (typeof HEADER_NAV_ITEMS)[number]): boolean => {
    if (item.label === "SOBRE") return location.pathname === "/sobre";
    if (item.matchCategory) {
      return (
        location.pathname === "/colecao" && currentCat === item.matchCategory
      );
    }
    if (item.label === "COLEÇÕES") {
      return (
        location.pathname === "/colecao" &&
        !currentCat &&
        params.get("ver") === "todos"
      );
    }
    if (item.label === "NOVIDADES") {
      return (
        location.pathname === "/colecao" &&
        !currentCat &&
        params.get("ver") !== "todos"
      );
    }
    return false;
  };

  return (
    <header className="fixed inset-x-0 top-0 z-50 border-b border-[#8C867E]/25 bg-[#F5F2EC]/95 backdrop-blur-sm">
      <div className="mx-auto flex h-16 max-w-[1440px] items-center justify-between px-5 md:h-20 md:px-10">
        {/* Esquerda: menu mobile / navegação desktop */}
        <div className="flex flex-1 items-center">
          <button
            type="button"
            onClick={onOpenMenu}
            aria-label="Abrir menu"
            className="inline-flex h-9 w-9 items-center justify-center text-[#1C1B1A] transition-colors hover:text-[#4A3B32] xl:hidden"
          >
            <Menu className="h-5 w-5" strokeWidth={1.25} />
          </button>

          <nav
            aria-label="Navegação principal"
            className="hidden items-center gap-6 xl:flex"
          >
            {HEADER_NAV_ITEMS.map((item) => {
              const active = isNavActive(item);
              return (
                <Link
                  key={item.label}
                  to={item.to}
                  data-active={active}
                  className={`editorial-link whitespace-nowrap text-[11px] font-normal uppercase tracking-[0.14em] ${
                    active
                      ? "text-[#4A3B32]"
                      : "text-[#1C1B1A] hover:text-[#4A3B32]"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>
        </div>

        {/* Centro: wordmark REVEST */}
        <div className="flex shrink-0 items-center justify-center">
          <Link to="/" aria-label="REVEST — Página inicial" className="py-2">
            <Wordmark className="text-[22px] md:text-[26px]" />
          </Link>
        </div>

        {/* Direita: ícones lineares finos */}
        <div className="flex flex-1 items-center justify-end gap-3 md:gap-5">
          <button
            type="button"
            onClick={onOpenSearch}
            aria-label="Buscar peças"
            className="inline-flex h-9 w-9 items-center justify-center text-[#1C1B1A] transition-colors hover:text-[#4A3B32]"
          >
            <Search className="h-[18px] w-[18px]" strokeWidth={1.25} />
          </button>

          <Link
            to="/conta"
            aria-label={isAuthenticated ? "Minha conta" : "Entrar na conta"}
            className="relative hidden h-9 w-9 items-center justify-center text-[#1C1B1A] transition-colors hover:text-[#4A3B32] sm:inline-flex"
          >
            <User className="h-[18px] w-[18px]" strokeWidth={1.25} />
            {isAuthenticated && (
              <span
                aria-hidden="true"
                className="absolute right-1.5 top-2 h-1.5 w-1.5 bg-[#4A3B32]"
              />
            )}
          </Link>

          <button
            type="button"
            onClick={openDrawer}
            aria-label={`Abrir sacola (${itemCount} ${
              itemCount === 1 ? "item" : "itens"
            })`}
            className="relative inline-flex h-9 items-center justify-center gap-1.5 px-1 text-[#1C1B1A] transition-colors hover:text-[#4A3B32]"
          >
            <ShoppingBag className="h-[18px] w-[18px]" strokeWidth={1.25} />
            {itemCount > 0 && (
              <span className="text-[11px] font-normal tabular-nums tracking-[0.04em]">
                {itemCount}
              </span>
            )}
          </button>
        </div>
      </div>
    </header>
  );
}
