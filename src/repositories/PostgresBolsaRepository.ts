import prisma from "../config/dbConnectPostgres.js";
import type { Prisma } from "../generated/prisma/client.js";
import type {
    BolsaDTO,
    FiltroBolsaDTO,
    IBolsaRepository,
} from "./IBolsaRepository.js";

const DEFAULT_COVER = "https://placehold.co/300x450?text=No+Cover";

export class PostgresBolsaRepository implements IBolsaRepository {
    private toDTO(record: {
        id: string;
        name: string;
        category: string;
        size: string;
        color: string;
        price: Prisma.Decimal;
        cover: string;
    }): BolsaDTO {
        return {
            id: record.id,
            name: record.name,
            category: record.category,
            size: record.size,
            color: record.color,
            price: record.price.toNumber(),
            cover: record.cover,
        };
    }

    private isRecordNotFound(error: unknown): boolean {
        return (
            typeof error === "object" &&
            error !== null &&
            "code" in error &&
            (error as { code?: string }).code === "P2025"
        );
    }

    async listar(): Promise<BolsaDTO[]> {
        const registros = await prisma.bolsa.findMany();
        return registros.map((item) => this.toDTO(item));
    }

    async buscarPorId(id: string): Promise<BolsaDTO | null> {
        const registro = await prisma.bolsa.findUnique({ where: { id } });
        return registro ? this.toDTO(registro) : null;
    }

    async buscarPorFiltro(filtros: FiltroBolsaDTO): Promise<BolsaDTO[]> {
        const where: Prisma.BolsaWhereInput = {};

        if (filtros.nome) {
            where.name = { contains: filtros.nome, mode: "insensitive" };
        }
        if (filtros.categoria) where.category = filtros.categoria;
        if (filtros.cor) where.color = filtros.cor;
        if (filtros.tamanho) where.size = filtros.tamanho;

        if (filtros.preco !== undefined && filtros.preco !== "") {
            const precoNumerico = Number(filtros.preco);
            if (!Number.isNaN(precoNumerico)) {
                where.price = precoNumerico;
            }
        }

        const registros = await prisma.bolsa.findMany({ where });
        return registros.map((item) => this.toDTO(item));
    }

    async cadastrar(dados: BolsaDTO): Promise<BolsaDTO> {
        const criado = await prisma.bolsa.create({
            data: {
                name: dados.name,
                category: dados.category,
                size: dados.size,
                color: dados.color,
                price: dados.price,
                cover: dados.cover ?? DEFAULT_COVER,
            },
        });
        return this.toDTO(criado);
    }

    async atualizaTodos(id: string, dados: BolsaDTO): Promise<BolsaDTO | null> {
        try {
            const atualizado = await prisma.bolsa.update({
                where: { id },
                data: {
                    name: dados.name,
                    category: dados.category,
                    size: dados.size,
                    color: dados.color,
                    price: dados.price,
                    cover: dados.cover ?? DEFAULT_COVER,
                },
            });
            return this.toDTO(atualizado);
        } catch (error) {
            if (this.isRecordNotFound(error)) return null;
            throw error;
        }
    }

    async atualizaParcial(id: string, dados: Partial<BolsaDTO>): Promise<BolsaDTO | null> {
        const data: Prisma.BolsaUpdateInput = {};

        if (dados.name !== undefined) data.name = dados.name;
        if (dados.category !== undefined) data.category = dados.category;
        if (dados.size !== undefined) data.size = dados.size;
        if (dados.color !== undefined) data.color = dados.color;
        if (dados.price !== undefined) data.price = dados.price;
        if (dados.cover !== undefined) data.cover = dados.cover;

        try {
            const atualizado = await prisma.bolsa.update({ where: { id }, data });
            return this.toDTO(atualizado);
        } catch (error) {
            if (this.isRecordNotFound(error)) return null;
            throw error;
        }
    }

    async deletar(id: string): Promise<boolean> {
        try {
            await prisma.bolsa.delete({ where: { id } });
            return true;
        } catch (error) {
            if (this.isRecordNotFound(error)) return false;
            throw error;
        }
    }
}
