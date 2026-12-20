import { Link } from "react-router-dom";
import { Monogram } from "../components/brand/Monogram";

export function AboutPage() {
  return (
    <div className="mx-auto max-w-[1440px] px-6 pt-14 md:px-12 md:pt-24">
      <div className="grid grid-cols-1 gap-10 md:grid-cols-12">
        <div className="md:col-span-8">
          <h1 className="editorial-display text-[40px] text-[#1C1B1A] sm:text-[50px] lg:text-[60px]">
            Elegância silenciosa em sua forma mais{" "}
            <em className="font-normal italic">essencial</em>.
          </h1>
        </div>
        <div className="flex items-end md:col-span-4">
          <p className="text-[13px] font-light leading-relaxed text-[#5E5851]">
            A Revest nasce do encontro entre arquitetura minimalista e
            alfaiataria atemporal. Peças desenhadas fora do ritmo efêmero das
            estações.
          </p>
        </div>
      </div>

      <div className="mt-14 overflow-hidden bg-[#ECE7DE] md:mt-20">
        <img
          src="/images/about-atelier.jpg"
          alt="Ateliê Revest — linho cru, cashmere e pedra natural"
          className="aspect-[16/9] max-h-[600px] w-full object-cover"
        />
      </div>

      <div className="mt-20 grid grid-cols-1 gap-12 border-t border-[#1C1B1A]/12 pt-14 md:grid-cols-12 md:gap-16">
        <div className="md:col-span-5">
          <h2 className="editorial-heading text-[20px] text-[#1C1B1A]">
            A Matéria
          </h2>
          <p className="mt-4 max-w-md text-[13px] font-light leading-relaxed text-[#5E5851]">
            Selecionamos lã virgem double-face, linho puro europeu, cashmere
            escovado e couro de curtimento vegetal — priorizando caimento,
            respirabilidade e o modo como cada peça envelhece junto a quem
            veste.
          </p>
        </div>

        <div className="md:col-span-5 md:col-start-7">
          <h2 className="editorial-heading text-[20px] text-[#1C1B1A]">
            A Forma
          </h2>
          <p className="mt-4 max-w-md text-[13px] font-light leading-relaxed text-[#5E5851]">
            Cada costura, dobra e lapela respeita a geometria do corpo em
            movimento. Uma paleta mineral de creme, areia, café e carvão mantém
            todas as coleções em diálogo contínuo.
          </p>
        </div>
      </div>

      <div className="mt-24 flex flex-col items-start justify-between gap-8 border-t border-[#1C1B1A]/12 pt-12 sm:flex-row sm:items-center">
        <Monogram size={34} className="text-[#1C1B1A]" />
        <Link
          to="/colecao"
          className="editorial-link text-[10.5px] uppercase tracking-[0.18em] text-[#1C1B1A]"
        >
          Explorar a coleção
        </Link>
      </div>
    </div>
  );
}
