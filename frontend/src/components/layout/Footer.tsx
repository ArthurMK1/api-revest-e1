import { Link } from "react-router-dom";
import { Monogram } from "../brand/Monogram";
import { Wordmark } from "../brand/Wordmark";

export function Footer() {
  return (
    <footer className="mt-24 border-t border-[#8C867E]/25 bg-[#F5F2EC]">
      <div className="mx-auto max-w-[1440px] px-5 py-16 md:px-10 md:py-20">
        <div className="grid grid-cols-1 gap-12 md:grid-cols-12">
          <div className="md:col-span-5">
            <div className="flex items-center gap-4">
              <Monogram size={32} className="text-[#1C1B1A]" />
              <Wordmark className="text-[20px]" />
            </div>
            <p className="mt-5 max-w-sm text-xs leading-relaxed tracking-[0.02em] text-[#8C867E]">
              Silhuetas silenciosas, matérias naturais e rigor arquitetônico.
              Moda atemporal pensada para permanecer.
            </p>
          </div>

          <div className="md:col-span-3">
            <h3 className="text-[11px] uppercase tracking-[0.14em] text-[#1C1B1A]">
              Navegação
            </h3>
            <ul className="mt-4 space-y-2.5 text-xs text-[#8C867E]">
              <li>
                <Link to="/colecao" className="hover:text-[#1C1B1A]">
                  Coleção completa
                </Link>
              </li>
              <li>
                <Link
                  to="/colecao?categoria=Alfaiataria"
                  className="hover:text-[#1C1B1A]"
                >
                  Alfaiataria
                </Link>
              </li>
              <li>
                <Link
                  to="/colecao?categoria=Malharia"
                  className="hover:text-[#1C1B1A]"
                >
                  Malharia
                </Link>
              </li>
              <li>
                <Link
                  to="/colecao?categoria=Essenciais"
                  className="hover:text-[#1C1B1A]"
                >
                  Essenciais
                </Link>
              </li>
            </ul>
          </div>

          <div className="md:col-span-2">
            <h3 className="text-[11px] uppercase tracking-[0.14em] text-[#1C1B1A]">
              A Casa
            </h3>
            <ul className="mt-4 space-y-2.5 text-xs text-[#8C867E]">
              <li>
                <Link to="/sobre" className="hover:text-[#1C1B1A]">
                  Sobre a Revest
                </Link>
              </li>
              <li>
                <Link to="/conta" className="hover:text-[#1C1B1A]">
                  Minha Conta
                </Link>
              </li>
              <li>
                <Link to="/conta?aba=atelie" className="hover:text-[#1C1B1A]">
                  Ateliê
                </Link>
              </li>
            </ul>
          </div>

          <div className="md:col-span-2">
            <h3 className="text-[11px] uppercase tracking-[0.14em] text-[#1C1B1A]">
              Atendimento
            </h3>
            <p className="mt-4 text-xs leading-relaxed text-[#8C867E]">
              Segunda a Sexta
              <br />
              09h às 18h
              <br />
              contato@revest.com.br
            </p>
          </div>
        </div>

        <div className="mt-16 flex flex-col items-start justify-between gap-4 border-t border-[#8C867E]/20 pt-8 text-[11px] tracking-[0.06em] text-[#8C867E] sm:flex-row sm:items-center">
          <span>© {new Date().getFullYear()} REVEST. Todos os direitos reservados.</span>
          <span>Alto Luxo · Atemporal · Minimalista</span>
        </div>
      </div>
    </footer>
  );
}
