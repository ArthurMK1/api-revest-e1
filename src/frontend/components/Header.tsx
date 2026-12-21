import { useEffect, useState } from "react";
import { useAuth } from "../store/authStore";

interface Props {
  onNavigate: (route: string) => void;
}

const NAV_ITEMS = [
  { label: "Acervo", route: "#/" },
  { label: "Nova peça", route: "#/nova" },
];

export default function Header({ onNavigate }: Props) {
  const { isAuthenticated, user, logout } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 10);
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const go = (route: string) => {
    setMenuOpen(false);
    onNavigate(route);
  };

  return (
    <header
      className={`sticky top-0 z-40 w-full transition-colors duration-300 ${
        scrolled ? "bg-white/95 shadow-sm backdrop-blur" : "bg-white"
      }`}
    >
      <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-5">
        <button
          onClick={() => go("#/")}
          className="font-display text-2xl font-semibold tracking-[0.3em] uppercase"
        >
          REVEST
        </button>

        <nav className="hidden items-center gap-10 md:flex">
          {NAV_ITEMS.map((item) => (
            <button
              key={item.route}
              onClick={() => go(item.route)}
              className="text-xs font-medium tracking-widest uppercase text-ink-soft transition hover:text-ink"
            >
              {item.label}
            </button>
          ))}
          {isAuthenticated ? (
            <div className="flex items-center gap-4">
              <span className="text-xs tracking-widest uppercase text-ink-soft">
                {user?.name}
              </span>
              <button
                onClick={logout}
                className="border border-ink px-5 py-2 text-xs font-medium tracking-widest uppercase transition hover:bg-ink hover:text-white"
              >
                Sair
              </button>
            </div>
          ) : (
            <button
              onClick={() => go("#/login")}
              className="bg-ink px-5 py-2 text-xs font-medium tracking-widest uppercase text-white transition hover:bg-ink-soft"
            >
              Entrar
            </button>
          )}
        </nav>

        <button
          className="md:hidden"
          onClick={() => setMenuOpen((prev) => !prev)}
          aria-label="Abrir menu"
        >
          {menuOpen ? "✕" : "☰"}
        </button>
      </div>

      {menuOpen && (
        <div className="border-t border-line bg-white px-6 py-4 md:hidden">
          <div className="flex flex-col gap-3">
            {NAV_ITEMS.map((item) => (
              <button
                key={item.route}
                onClick={() => go(item.route)}
                className="text-left text-sm tracking-widest uppercase text-ink-soft"
              >
                {item.label}
              </button>
            ))}
            {isAuthenticated ? (
              <button
                onClick={() => {
                  setMenuOpen(false);
                  logout();
                }}
                className="text-left text-sm tracking-widest uppercase text-ink"
              >
                Sair ({user?.name})
              </button>
            ) : (
              <button
                onClick={() => go("#/login")}
                className="bg-ink px-5 py-2 text-sm tracking-widest uppercase text-white"
              >
                Entrar
              </button>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
