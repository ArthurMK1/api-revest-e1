import { Link } from "react-router-dom";

export function NotFoundPage() {
  return (
    <div className="mx-auto max-w-xl px-5 py-28 text-center">
      <span className="text-[11px] uppercase tracking-[0.2em] text-[#8C867E]">
        404
      </span>
      <h1 className="editorial-display mt-3 text-[38px] text-[#1C1B1A]">
        Página não encontrada.
      </h1>
      <p className="mt-3 text-xs text-[#8C867E]">
        O endereço solicitado não existe ou foi movido.
      </p>
      <Link
        to="/"
        className="mt-8 inline-block border border-[#1C1B1A] px-8 py-3 text-[11px] uppercase tracking-[0.16em] text-[#1C1B1A] transition-colors hover:bg-[#1C1B1A] hover:text-[#F5F2EC]"
      >
        Voltar ao início
      </Link>
    </div>
  );
}
