// Importação para processamento do .env
import "dotenv/config";
import { AsyncLocalStorage } from "node:async_hooks";


// motor responsavel por traduzir os comandos JS/TS em consultas SQL
import { PrismaClient } from "../generated/prisma/client.js";

// Adaptador oficial do prisma para o postgre ( atualizar o driver JS exrterno)
import { PrismaPg } from "@prisma/adapter-pg";

// BIblioteca postgre (node postgre)
import pg from "pg";
import { queryObjects } from "node:v8";
import { Query } from "mongoose";

// Armazena o ID do usuário isolado durante todo o ciclo de requisição HTTP
export const rlsStorage = new AsyncLocalStorage<string>();

// processa a string de conexão com o Postgre que está no arquivo .env
const connectionString = process.env.POSTGRES_URL;

// Pool ("Piscina de conexões")
const pool = new pg.Pool ({ connectionString });

// Incorpora o Pool no nosso adaptador 
const adapter = new PrismaPg(pool);

// Intancia o PrismaClient e passa o adaptador como configuração
const basePrisma = new PrismaClient ({adapter})
const prisma = basePrisma.$extends({

    query:{
        roupa:{
            async $allOperations({args, query}){
                const userId = rlsStorage.getStore();

                if(!userId){
                    return query (args);
                }
                const [,result] = await basePrisma.$transaction([

                    basePrisma.$executeRaw `SELECT set_config('app.current_user_id', ${userId}, true)`,
                    query(args),
                ])
            }
        }
    }
})

export default basePrisma;