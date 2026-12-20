// Importação para processamento do .env
import "dotenv/config";
import { AsyncLocalStorage } from "node:async_hooks";

// Motor responsável por traduzir os comandos JS/TS em consultas SQL
import { PrismaClient } from "../generated/prisma/client.js";

// Adaptador oficial do prisma para o PostgreSQL
import { PrismaPg } from "@prisma/adapter-pg";

// Biblioteca PostgreSQL (node-postgres)
import pg from "pg";

// Armazena o ID do usuário isolado durante todo o ciclo de requisição HTTP
export const rlsStorage = new AsyncLocalStorage<string>();

// Processa a string de conexão com o PostgreSQL que está no arquivo .env
const connectionString = process.env.POSTGRES_URL;

// Pool de conexões
const pool = new pg.Pool({ connectionString });

// Incorpora o Pool no adaptador
const adapter = new PrismaPg(pool);

// Instancia o PrismaClient base e passa o adaptador como configuração
export const basePrisma = new PrismaClient({ adapter });

async function runWithUserContext<T>(args: unknown, query: (args: any) => any): Promise<T> {
    const userId = rlsStorage.getStore();

    if (!userId) {
        return query(args);
    }

    const [, result] = await basePrisma.$transaction([
        basePrisma.$executeRaw`SELECT set_config('app.current_user_id', ${userId}, true)`,
        query(args),
    ]);

    return result as T;
}

const prisma = basePrisma.$extends({
    query: {
        roupa: {
            async $allOperations({ args, query }) {
                return runWithUserContext(args, query);
            },
        },
        calcado: {
            async $allOperations({ args, query }) {
                return runWithUserContext(args, query);
            },
        },
        bolsa: {
            async $allOperations({ args, query }) {
                return runWithUserContext(args, query);
            },
        },
    },
});

export default prisma;
