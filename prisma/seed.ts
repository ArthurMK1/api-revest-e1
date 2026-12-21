import "dotenv/config";
import bcrypt from "bcrypt";
import { basePrisma } from "../src/config/dbConnectPostgres.js";

interface SeedItem {
  name: string;
  category: string;
  size: string;
  color: string;
  price: number;
  cover: string;
}

const ROUPAS_SEED: SeedItem[] = [
  {
    name: "Sobretudo de Lã Double-Face",
    category: "Alfaiataria",
    size: "M",
    color: "Bege Areia",
    price: 3890,
    cover: "/images/products/sobretudo-bege.jpg",
  },
  {
    name: "Blazer Estruturado em Lã Virgem",
    category: "Alfaiataria",
    size: "P",
    color: "Areia",
    price: 2490,
    cover: "/images/products/blazer-alfaiataria.jpg",
  },
  {
    name: "Calça de Alfaiataria em Linho",
    category: "Essenciais",
    size: "M",
    color: "Off-White",
    price: 1250,
    cover: "/images/products/calca-linho.jpg",
  },
  {
    name: "Suéter de Cashmere Off-White",
    category: "Malharia",
    size: "M",
    color: "Off-White",
    price: 2400,
    cover: "/images/products/sueter-off-white.jpg",
  },
  {
    name: "Camisa de Seda Crua Minimalista",
    category: "Essenciais",
    size: "P",
    color: "Creme",
    price: 1480,
    cover: "/images/products/camisa-seda.jpg",
  },
  {
    name: "Cardigan Tricot em Lã Merino",
    category: "Malharia",
    size: "G",
    color: "Marrom Café",
    price: 1890,
    cover: "/images/products/cardigan-tricot.jpg",
  },
];

const CALCADOS_SEED: SeedItem[] = [
  {
    name: "Mocassim em Couro Italiano Café",
    category: "Mocassins",
    size: "37",
    color: "Marrom Café",
    price: 1690,
    cover: "/images/products/mocassim-couro.jpg",
  },
  {
    name: "Mocassim em Couro Italiano Café",
    category: "Mocassins",
    size: "39",
    color: "Marrom Café",
    price: 1690,
    cover: "/images/prod-calcado-mocassim.jpg",
  },
  {
    name: "Sapatilha Bico Quadrado em Couro",
    category: "Sapatilhas",
    size: "36",
    color: "Bege Areia",
    price: 1290,
    cover: "/images/products/sapatilha-bege.jpg",
  },
  {
    name: "Bota Cano Curto Arquitetônica",
    category: "Botas",
    size: "38",
    color: "Preto Carvão",
    price: 2150,
    cover: "/images/products/bota-preta.jpg",
  },
  {
    name: "Mule Minimalista em Camurça",
    category: "Mules",
    size: "40",
    color: "Cinza Quente",
    price: 1380,
    cover: "/images/products/mule-camurca.jpg",
  },
];

const BOLSAS_SEED: SeedItem[] = [
  {
    name: "Tote Arquitetônica em Couro",
    category: "Totes",
    size: "G",
    color: "Bege Areia",
    price: 3290,
    cover: "/images/products/bolsa-tote-couro.jpg",
  },
  {
    name: "Bolsa Tiracolo Minimalista",
    category: "Tiracolo",
    size: "M",
    color: "Marrom Café",
    price: 2480,
    cover: "/images/products/bolsa-tiracolo.jpg",
  },
  {
    name: "Clutch Estruturada em Couro",
    category: "Clutches",
    size: "P",
    color: "Preto Carvão",
    price: 1650,
    cover: "/images/products/clutch-preta.jpg",
  },
  {
    name: "Bucket Bag em Camurça Crua",
    category: "Bucket",
    size: "M",
    color: "Off-White",
    price: 2190,
    cover: "/images/products/bucket-bag.jpg",
  },
  {
    name: "Mini Tote em Couro Natural",
    category: "Totes",
    size: "Mini",
    color: "Cinza Quente",
    price: 1980,
    cover: "/images/products/mini-tote.jpg",
  },
];

async function seed() {
  const email = "atelie@revest.com.br";
  const rawPassword = process.env.SEED_ATELIER_PASSWORD || "revest2026";
  const passwordHash = await bcrypt.hash(rawPassword, 10);

  const atelierUser = await basePrisma.user.upsert({
    where: { email },
    update: {},
    create: {
      name: "Ateliê Revest",
      email,
      password: passwordHash,
    },
  });

  // Insere ou atualiza capas das roupas do Ateliê respeitando a política RLS original da tabela "Roupa"
  let roupasCriadas = 0;
  for (const item of ROUPAS_SEED) {
    const inserted = await basePrisma.$transaction(async (tx) => {
      await tx.$executeRaw`SELECT set_config('app.current_user_id', ${atelierUser.id}, true)`;
      const existing = await tx.roupa.findFirst({
        where: {
          name: item.name,
          size: item.size,
          color: item.color,
        },
      });
      if (existing) {
        await tx.roupa.update({
          where: { id: existing.id },
          data: { cover: item.cover },
        });
        return false;
      }
      await tx.roupa.create({
        data: {
          ...item,
          userId: atelierUser.id,
        },
      });
      return true;
    });
    if (inserted) roupasCriadas += 1;
  }

  let calcadosCriados = 0;
  for (const item of CALCADOS_SEED) {
    const existing = await basePrisma.calcado.findFirst({
      where: {
        name: item.name,
        size: item.size,
        color: item.color,
        userId: atelierUser.id,
      },
    });
    if (existing) {
      await basePrisma.calcado.update({
        where: { id: existing.id },
        data: { cover: item.cover },
      });
    } else {
      await basePrisma.calcado.create({
        data: {
          ...item,
          userId: atelierUser.id,
        },
      });
      calcadosCriados += 1;
    }
  }

  let bolsasCriadas = 0;
  for (const item of BOLSAS_SEED) {
    const existing = await basePrisma.bolsa.findFirst({
      where: {
        name: item.name,
        size: item.size,
        color: item.color,
        userId: atelierUser.id,
      },
    });
    if (existing) {
      await basePrisma.bolsa.update({
        where: { id: existing.id },
        data: { cover: item.cover },
      });
    } else {
      await basePrisma.bolsa.create({
        data: {
          ...item,
          userId: atelierUser.id,
        },
      });
      bolsasCriadas += 1;
    }
  }

  const [totalRoupas, totalCalcados, totalBolsas] = await Promise.all([
    basePrisma.$transaction(async (tx) => {
      await tx.$executeRaw`SELECT set_config('app.current_user_id', ${atelierUser.id}, true)`;
      return tx.roupa.count();
    }),
    basePrisma.calcado.count(),
    basePrisma.bolsa.count(),
  ]);

  console.log("Seed concluído com sucesso!");
  console.log(`Usuário do ateliê: ${atelierUser.email}`);
  console.log(
    `Novos cadastros — Roupas: ${roupasCriadas}, Calçados: ${calcadosCriados}, Bolsas: ${bolsasCriadas}`
  );
  console.log(
    `Totais no banco — Roupas (do ateliê): ${totalRoupas}, Calçados: ${totalCalcados}, Bolsas: ${totalBolsas}`
  );
}

seed()
  .catch((error) => {
    console.error("Erro ao executar seed:", error);
    process.exit(1);
  })
  .finally(async () => {
    await basePrisma.$disconnect();
  });
