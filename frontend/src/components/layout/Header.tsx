import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { Menu, Search, ShoppingBag, User } from "lucide-react";
import { Wordmark } from "../brand/Wordmark";
import { useCart } from "../../context/CartContext";
import { useAuth } from "../../context/AuthContext";
import { normalizeText } from "../../utils/format";

export const HEADER_NAV_ITEMS = [
  { label: "NOVIDADES", to: "/colecao", matchTipo: null },
  { label: "COLEÇÕES", to: "/colecao?ver=todos", matchTipo: null },
  { label: "ROUPAS", to: "/colecao?tipo=roupas", matchTipo: "roupas" },
  { label: "CALÇADOS", to: "/colecao?tipo=calcados", matchTipo: "calcados" },
  { label: "BOLSAS", to: "/colecao?tipo=bolsas", matchTipo: "bolsas" },
  { label: "SOBRE", to: "/sobre", matchTipo: null },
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
  const currentTipo = normalizeText(params.get("tipo") ?? "");

  const isHome = location.pathname === "/";
  const [scrolled, setScrolled] = useState(false);
  const [hovered, setHovered] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Na home sem scroll e sem hover, o header repousa translúcido sobre o hero edge-to-edge
  const overHero = isHome && !scrolled && !hovered;

  const isNavActive = (item: (typeof HEADER_NAV_ITEMS)[number]): boolean => {
    if (item.label === "SOBRE") return location.pathname === "/sobre";
    if (item.matchTipo) {
      return (
        location.pathname === "/colecao" && currentTipo === item.matchTipo
      );
    }
    if (item.label === "COLEÇÕES") {
      return (
        location.pathname === "/colecao" &&
        !currentTipo &&
        params.get("ver") === "todos"
      );
    }
    if (item.label === "NOVIDADES") {
      return (
        location.pathname === "/colecao" &&
        !currentTipo &&
        params.get("ver") !== "todos"
      );
    }
    return false;
  };

  return (
    <header
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      className={`fixed inset-x-0 top-0 z-50 transition-colors duration-300 ${
        overHero
          ? "border-b border-transparent bg-transparent text-[#F5F2EC]"
          : "border-b border-[#1C1B1A]/10 bg-[#F5F2EC]/96 text-[#1C1B1A] backdrop-blur-sm"
      }`}
    >
      <div className="flex h-16 w-full items-center justify-between px-6 md:h-[72px] md:px-12">
        {/* Esquerda: menu mobile / navegação desktop */}
        <div className="flex flex-1 items-center">
          <button
            type="button"
            onClick={onOpenMenu}
            aria-label="Abrir menu"
            className="inline-flex h-9 w-9 items-center justify-center transition-opacity hover:opacity-70 xl:hidden"
          >
            <Menu className="h-5 w-5" strokeWidth={1.15} />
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
                  className={`editorial-link whitespace-nowrap text-[10.5px] font-normal uppercase tracking-[0.16em] ${
                    active
                      ? overHero
                        ? "text-[#F5F2EC]"
                        : "text-[#4A3B32]"
                      : overHero
                        ? "text-[#F5F2EC]/90 hover:text-[#F5F2EC]"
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
            <Wordmark className="text-[21px] md:text-[25px]" />
          </Link>
        </div>

        {/* Direita: ícones lineares finos */}
        <div className="flex flex-1 items-center justify-end gap-3 md:gap-5">
          <button
            type="button"
            onClick={onOpenSearch}
            aria-label="Buscar peças"
            className="inline-flex h-9 w-9 items-center justify-center transition-opacity hover:opacity-70"
          >
            <Search className="h-[17px] w-[17px]" strokeWidth={1.15} />
          </button>

          <Link
            to="/conta"
            aria-label={isAuthenticated ? "Minha conta" : "Entrar na conta"}
            className="relative hidden h-9 w-9 items-center justify-center transition-opacity hover:opacity-70 sm:inline-flex"
          >
            <User className="h-[17px] w-[17px]" strokeWidth={1.15} />
            {isAuthenticated && (
              <span
                aria-hidden="true"
                className={`absolute right-1.5 top-2 h-1.5 w-1.5 ${
                  overHero ? "bg-[#F5F2EC]" : "bg-[#4A3B32]"
                }`}
              />
            )}
          </Link>

          <button
            type="button"
            onClick={openDrawer}
            aria-label={`Abrir sacola (${itemCount} ${
              itemCount === 1 ? "item" : "itens"
            })`}
            className="relative inline-flex h-9 items-center justify-center gap-1.5 px-1 transition-opacity hover:opacity-70"
          >
            <ShoppingBag className="h-[17px] w-[17px]" strokeWidth={1.15} />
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
