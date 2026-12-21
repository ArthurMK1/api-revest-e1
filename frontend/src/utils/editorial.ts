import type { ProductEntityType, Roupa } from "../types";
import { normalizeText, PLACEHOLDER_GARMENT_IMAGE } from "./format";

export interface EditorialSpecs {
  composition: string[];
  measurements: string[];
  care: string[];
  measurementsLabel: string;
}

export interface ProductVariantGroup {
  variants: Roupa[];
  availableSizes: string[];
  availableColors: string[];
  secondaryCover: string | null;
}

const SIZE_ORDER = [
  "MINI",
  "PP",
  "XS",
  "P",
  "S",
  "M",
  "G",
  "L",
  "GG",
  "XL",
  "34",
  "35",
  "36",
  "37",
  "38",
  "39",
  "40",
  "41",
  "42",
  "43",
  "44",
  "45",
  "46",
  "U",
];

export function sortSizes(sizes: string[]): string[] {
  return [...sizes].sort((a, b) => {
    const indexA = SIZE_ORDER.indexOf(a.trim().toUpperCase());
    const indexB = SIZE_ORDER.indexOf(b.trim().toUpperCase());
    if (indexA !== -1 && indexB !== -1) return indexA - indexB;
    if (indexA !== -1) return -1;
    if (indexB !== -1) return 1;
    return a.localeCompare(b, "pt-BR");
  });
}

export function groupProductVariants(
  allProducts: Roupa[],
  current: Roupa
): ProductVariantGroup {
  const targetName = normalizeText(current.name);
  const siblings = allProducts.filter(
    (item) =>
      normalizeText(item.name) === targetName &&
      (item.entityType ?? "roupas") === (current.entityType ?? "roupas")
  );
  const variants = siblings.length > 0 ? siblings : [current];

  const sizeSet = new Set<string>();
  const colorSet = new Set<string>();
  let secondaryCover: string | null = null;

  for (const item of variants) {
    if (item.size) sizeSet.add(item.size.trim().toUpperCase());
    if (item.color) colorSet.add(item.color.trim());
    if (
      !secondaryCover &&
      item.id !== current.id &&
      item.cover &&
      item.cover !== current.cover &&
      item.cover !== PLACEHOLDER_GARMENT_IMAGE
    ) {
      secondaryCover = item.cover;
    }
  }

  return {
    variants,
    availableSizes: sortSizes(Array.from(sizeSet)),
    availableColors: Array.from(colorSet),
    secondaryCover,
  };
}

export function getEditorialSpecs(
  category: string,
  color: string,
  size: string,
  entityType: ProductEntityType = "roupas"
): EditorialSpecs {
  if (entityType === "calcados") {
    return {
      measurementsLabel: "Numeração e Caimento",
      composition: [
        "Cabedal em couro bovino integral ou camurça italiana de toque macio.",
        "Forro interno respirável em couro natural sem tingimento químico excessivo.",
        `Solado estruturado em couro com salto arquitetônico fosco na cor ${color}.`,
      ],
      measurements: [
        `Forma fiel à numeração brasileira — referência ${size}.`,
        "Bico desenhado para acomodar o pé com estabilidade ao longo do dia.",
        "Entre duas numerações, recomendamos optar pelo número maior.",
      ],
      care: [
        "Limpar suavemente com pano seco ou escova macia após o uso.",
        "Hidratar periodicamente com creme neutro próprio para couros naturais.",
        "Armazenar com fôrmas de madeira e em sacos individuais de algodão cru.",
      ],
    };
  }

  if (entityType === "bolsas") {
    return {
      measurementsLabel: "Dimensões e Estrutura",
      composition: [
        "Couro de flor integral liso ou camurça selecionada com curtimento vegetal.",
        "Interior forrado em algodão sarjado ou suede suave na paleta da casa.",
        `Ferragens discretas sem logotipos aparentes em tonalidade ${color}.`,
      ],
      measurements: [
        `Proporção arquitetônica — formato ${size}.`,
        "Estrutura leve e organizada com bolso interno minimalista.",
        "Alça calibrada para uso confortável no ombro ou na mão.",
      ],
      care: [
        "Evitar exposição prolongada à chuva direta e superfícies abrasivas.",
        "Guardar preenchida com papel de seda neutro dentro da dust bag Revest.",
        "Limpar apenas com flanela seca e macia; não utilizar solventes.",
      ],
    };
  }

  const normalized = normalizeText(category);

  if (
    normalized.includes("alfaiataria") ||
    normalized.includes("blazer") ||
    normalized.includes("sobretudo") ||
    normalized.includes("casaco")
  ) {
    return {
      measurementsLabel: "Medidas e Caimento",
      composition: [
        "100% Lã virgem penteada de gramatura média com caimento arquitetônico.",
        "Forro interno respirável em cupro acetinado na tonalidade da peça.",
        `Acabamento fosco em tom ${color}, com botões de chifre natural.`,
      ],
      measurements: [
        `Modelagem estruturada com ombro levemente desenhado — referência tamanho ${size}.`,
        "Comprimento alongado pensado para sobreposição equilibrada.",
        "Recomendamos manter seu tamanho habitual para silhueta precisa.",
      ],
      care: [
        "Lavar exclusivamente a seco em lavanderia especializada.",
        "Armazenar em cabide anatômico de madeira com capa respirável de algodão.",
        "Passar apenas a vapor em baixa temperatura pelo avesso.",
      ],
    };
  }

  if (
    normalized.includes("malharia") ||
    normalized.includes("tricot") ||
    normalized.includes("sueter") ||
    normalized.includes("cashmere")
  ) {
    return {
      measurementsLabel: "Medidas e Caimento",
      composition: [
        "Fio nobre de toque macio em blend de cashmere e lã merino extrafina.",
        "Trama densa e silenciosa que preserva a estrutura ao longo das estações.",
        `Tonalidade orgânica ${color}, tingimento de baixo impacto.`,
      ],
      measurements: [
        `Caimento relaxado e fluido — referência tamanho ${size}.`,
        "Gola e punhos em ponto canelado de recuperação suave.",
        "Para um ajuste mais próximo ao corpo, opte por um tamanho menor.",
      ],
      care: [
        "Lavar à mão em água fria com sabão neutro específico para fibras naturais.",
        "Não torcer; secar na horizontal à sombra sobre toalha de algodão.",
        "Guardar dobrado para preservar a geometria original dos ombros.",
      ],
    };
  }

  if (
    normalized.includes("calca") ||
    normalized.includes("vestido") ||
    normalized.includes("camisa") ||
    normalized.includes("essencia")
  ) {
    return {
      measurementsLabel: "Medidas e Caimento",
      composition: [
        "Linho puro europeu ou seda fosca de alta densidade com toque seco e fresco.",
        "Costuras francesas internas que garantem durabilidade e acabamento limpo.",
        `Cor atemporal ${color}, desenhada para compor combinações monocromáticas.`,
      ],
      measurements: [
        `Silhueta fluida com proporção equilibrada — referência tamanho ${size}.`,
        "Caimento natural que acompanha o movimento sem excesso de volume.",
        "Consulte a variação de tamanho para ajustar o caimento desejado.",
      ],
      care: [
        "Lavar em ciclo delicado ou à mão com água fria e detergente suave.",
        "Secar naturalmente à sombra; evitar secadora.",
        "Passar levemente úmido ou utilizar vaporizador para manter a textura natural.",
      ],
    };
  }

  return {
    measurementsLabel: "Medidas e Caimento",
    composition: [
      "Fibras naturais selecionadas com foco em conforto, longevidade e caimento limpo.",
      "Acabamentos internos discretos em padrão de ateliê.",
      `Paleta mineral em tom ${color}.`,
    ],
    measurements: [
      `Modelagem contemporânea e atemporal — referência tamanho ${size}.`,
      "Proporções equilibradas para transitar entre ocasiões formais e cotidianas.",
      "Escolha seu tamanho habitual para o caimento proposto pela coleção.",
    ],
    care: [
      "Higienizar com água fria e sabão neutro ou em lavagem a seco delicada.",
      "Secar à sombra em superfície ventilada.",
      "Conservar ao abrigo de luz solar direta para preservar o pigmento.",
    ],
  };
}
