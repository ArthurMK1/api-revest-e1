import { z } from "zod";
import { coverUrlSchema } from "./roupaValidator.js";

export const criarBolsaValidator = z.object({
    name: z.string().min(4, "O nome deve ter pelo menos 4 caracteres."),
    size: z.string().min(1, "Informe o tamanho.").max(10, "O tamanho da bolsa deve ter no máximo 10 caracteres."),
    price: z.number().positive("A bolsa não pode ter preço negativo."),
    category: z.string().min(2, "Informe a categoria."),
    color: z.string().min(2, "Informe a cor."),
    cover: coverUrlSchema,
});

export const atualizarBolsaValidator = criarBolsaValidator.partial();
