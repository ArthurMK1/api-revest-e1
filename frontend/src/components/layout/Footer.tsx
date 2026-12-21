import { Link } from "react-router-dom";
import { Monogram } from "../brand/Monogram";

export function Footer() {
  return (
    <footer className="mt-28 border-t border-[#1C1B1A]/12 bg-[#F5F2EC]">
      <div className="mx-auto max-w-[1440px] px-6 py-16 md:px-12 md:py-20">
        <div className="grid grid-cols-2 gap-10 md:grid-cols-12">
          <div className="col-span-2 md:col-span-5">
            <div className="flex items-center gap-3.5 text-[#1C1B1A]">
              <Monogram size={28} />
              <span className="text-[11px] uppercase tracking-[0.18em] text-[#5E5851]">
                São Paulo
              </span>
            </div>
          </div>

          <div className="md:col-span-3">
            <h3 className="text-[10.5px] uppercase tracking-[0.16em] text-[#1C1B1A]">
              Coleção
            </h3>
            <ul className="mt-4 space-y-2.5 text-[12px] text-[#5E5851]">
              <li>
                <Link to="/colecao" className="hover:text-[#1C1B1A]">
                  Acervo completo
                </Link>
              </li>
              <li>
                <Link
                  to="/colecao?tipo=roupas"
                  className="hover:text-[#1C1B1A]"
                >
                  Roupas
                </Link>
              </li>
              <li>
                <Link
                  to="/colecao?tipo=calcados"
                  className="hover:text-[#1C1B1A]"
                >
                  Calçados
                </Link>
              </li>
              <li>
                <Link
                  to="/colecao?tipo=bolsas"
                  className="hover:text-[#1C1B1A]"
                >
                  Bolsas
                </Link>
              </li>
            </ul>
          </div>

          <div className="md:col-span-2">
            <h3 className="text-[10.5px] uppercase tracking-[0.16em] text-[#1C1B1A]">
              Casa
            </h3>
            <ul className="mt-4 space-y-2.5 text-[12px] text-[#5E5851]">
              <li>
                <Link to="/sobre" className="hover:text-[#1C1B1A]">
                  Sobre
                </Link>
              </li>
              <li>
                <Link to="/conta" className="hover:text-[#1C1B1A]">
                  Conta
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
            <h3 className="text-[10.5px] uppercase tracking-[0.16em] text-[#1C1B1A]">
              Contato
            </h3>
            <p className="mt-4 text-[12px] leading-relaxed text-[#5E5851]">
              contato@revest.com.br
              <br />
              Seg – Sex, 09h – 18h
            </p>
          </div>
        </div>

        <div className="mt-16 border-t border-[#1C1B1A]/10 pt-6 text-[10.5px] tracking-[0.12em] text-[#5E5851]">
          © {new Date().getFullYear()} REVEST
        </div>
      </div>
    </footer>
  );
}
