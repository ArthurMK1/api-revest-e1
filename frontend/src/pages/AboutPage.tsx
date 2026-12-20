import { Link } from "react-router-dom";
import { Monogram } from "../components/brand/Monogram";

export function AboutPage() {
  return (
    <div className="revest-fade-in mx-auto max-w-[1440px] px-5 pt-12 md:px-10 md:pt-20">
      <div className="mx-auto max-w-3xl text-center">
        <Monogram size={42} className="mx-auto text-[#1C1B1A]" />
        <span className="mt-6 block text-[11px] uppercase tracking-[0.22em] text-[#8C867E]">
          Sobre a Casa
        </span>
        <h1 className="editorial-display mt-4 text-[38px] text-[#1C1B1A] md:text-[52px]">
          Elegância silenciosa em sua forma mais essencial.
        </h1>
        <p className="mx-auto mt-6 max-w-xl text-[14px] font-light leading-relaxed text-[#8C867E]">
          A Revest nasce do encontro entre arquitetura minimalista e alfaiataria
          atemporal. Criamos peças pensadas fora do ritmo efêmero das
          tendências — guiadas por matérias naturais, proporções precisas e
          silêncio visual.
        </p>
      </div>

      <div className="mt-16 overflow-hidden bg-[#D8CFC2]/30 md:mt-20">
        <img
          src="/images/about-atelier.jpg"
          alt="Ateliê Revest — linho cru, cashmere e pedra natural"
          className="aspect-[16/9] max-h-[560px] w-full object-cover"
        />
      </div>

      <div className="mt-20 grid grid-cols-1 gap-12 border-t border-[#8C867E]/25 pt-14 md:grid-cols-3 md:gap-16">
        <div>
          <span className="text-[11px] uppercase tracking-[0.16em] text-[#4A3B32]">
            01 · Matéria
          </span>
          <h2 className="editorial-heading mt-3 text-[20px] text-[#1C1B1A]">
            Fibras Nobres
          </h2>
          <p className="mt-3 text-xs leading-relaxed text-[#8C867E]">
            Selecionamos lã virgem double-face, linho puro e cashmere de toque
            macio, priorizando respirabilidade, caimento e longevidade real.
          </p>
        </div>

        <div>
          <span className="text-[11px] uppercase tracking-[0.16em] text-[#4A3B32]">
            02 · Forma
          </span>
          <h2 className="editorial-heading mt-3 text-[20px] text-[#1C1B1A]">
            Rigor Arquitetônico
          </h2>
          <p className="mt-3 text-xs leading-relaxed text-[#8C867E]">
            Cada costura, dobra e lapela respeita a geometria do corpo em
            movimento, equilibrando estrutura e fluidez sem adornos supérfluos.
          </p>
        </div>

        <div>
          <span className="text-[11px] uppercase tracking-[0.16em] text-[#4A3B32]">
            03 · Tempo
          </span>
          <h2 className="editorial-heading mt-3 text-[20px] text-[#1C1B1A]">
            Permanência
          </h2>
          <p className="mt-3 text-xs leading-relaxed text-[#8C867E]">
            Uma paleta mineral de tons creme, areia, café e carvão permite que
            todas as coleções conversem entre si estação após estação.
          </p>
        </div>
      </div>

      <div className="mt-20 text-center">
        <Link
          to="/colecao"
          className="inline-block border border-[#1C1B1A] px-10 py-3.5 text-[11px] uppercase tracking-[0.18em] text-[#1C1B1A] transition-colors hover:bg-[#1C1B1A] hover:text-[#F5F2EC]"
        >
          Explorar a coleção
        </Link>
      </div>
    </div>
  );
}
