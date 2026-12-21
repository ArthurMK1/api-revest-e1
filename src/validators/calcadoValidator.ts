import { z } from "zod";
import { coverUrlSchema } from "./roupaValidator.js";

export const criarCalcadoValidator = z.object({
    name: z.string().min(4, "O nome deve ter pelo menos 4 caracteres."),
    size: z.string().min(1, "Informe a numeração.").max(4, "A numeração do calçado deve ter no máximo 4 caracteres."),
    price: z.number().positive("O calçado não pode ter preço negativo."),
    category: z.string().min(2, "Informe a categoria."),
    color: z.string().min(2, "Informe a cor."),
    cover: coverUrlSchema,
});

export const atualizarCalcadoValidator = criarCalcadoValidator.partial();
