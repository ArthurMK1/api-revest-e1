import { useEffect } from "react";
import { Link } from "react-router-dom";
import { X } from "lucide-react";
import { Wordmark } from "../brand/Wordmark";
import { HEADER_NAV_ITEMS } from "./Header";
import { useAuth } from "../../context/AuthContext";

interface MobileMenuProps {
  isOpen: boolean;
  onClose: () => void;
}

export function MobileMenu({ isOpen, onClose }: MobileMenuProps) {
  const { isAuthenticated, user } = useAuth();

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-[70] flex"
      role="dialog"
      aria-modal="true"
      aria-label="Menu de navegação"
    >
      <div
        className="fixed inset-0 bg-[#1C1B1A]/35 transition-opacity"
        onClick={onClose}
      />

      <aside className="revest-slide-left relative z-10 flex h-full w-full max-w-xs flex-col border-r border-[#8C867E]/30 bg-[#F5F2EC] p-7">
        <div className="flex items-center justify-between border-b border-[#8C867E]/25 pb-5">
          <Wordmark className="text-[20px]" />
          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar menu"
            className="inline-flex h-8 w-8 items-center justify-center text-[#1C1B1A] hover:text-[#4A3B32]"
          >
            <X className="h-5 w-5" strokeWidth={1.25} />
          </button>
        </div>

        <nav className="mt-8 flex flex-col gap-5" aria-label="Menu mobile">
          {HEADER_NAV_ITEMS.map((item) => (
            <Link
              key={item.label}
              to={item.to}
              onClick={onClose}
              className="editorial-heading text-[18px] text-[#1C1B1A] transition-colors hover:text-[#4A3B32]"
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="mt-auto border-t border-[#8C867E]/25 pt-6">
          <Link
            to="/conta"
            onClick={onClose}
            className="block text-[11px] uppercase tracking-[0.14em] text-[#1C1B1A] transition-colors hover:text-[#4A3B32]"
          >
            {isAuthenticated
              ? `Conta — ${user?.name ?? "Cliente"}`
              : "Entrar / Criar Conta"}
          </Link>
          <p className="mt-4 text-[11px] tracking-[0.06em] text-[#8C867E]">
            Quiet Luxury · Moda Atemporal
          </p>
        </div>
      </aside>
    </div>
  );
}
