//IMPORTAÇÕES BANCO DE DADOS E O REPOSITÓRIO DE USUÁRIO
import type { promises } from "node:dns";
import prisma from "../config/dbConnectPostgres.js";
import type { CreateUserDTO, IUserRepository, UserData } from "./IUserRepository.js";

//CRIAÇÃO DA CLASSE IMPLEMENTANDO O IUserRepository
export class PostgresUserRepository implements IUserRepository{
    async findByEmail(email: string): Promise<UserData | null> {
        const user = await prisma.user.findUnique({
            where:{ email },
        });

        return user;
    }

    async create(data: CreateUserDTO): Promise<UserData>{
        const user = await prisma.user.create({
            data: {
                name: data.name,
                email: data.email,
                password: data.password,
            },
        });

        return user;
    }
}