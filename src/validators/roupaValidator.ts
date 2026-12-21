import { z } from "zod";

export const coverUrlSchema = z
    .string()
    .refine(
        (val) => {
            if (val === "") return true;
            if (val.startsWith("/images/")) return true;
            try {
                const parsed = new URL(val);
                return parsed.protocol === "http:" || parsed.protocol === "https:";
            } catch {
                return false;
            }
        },
        "A capa deve ser uma URL válida (http/https) ou caminho /images/."
    )
    .optional()
    .transform((val) => (val === "" ? undefined : val));

// CRIAR AS REGRAS PARA CADASTRO (POST) E PARA ATUALIZAÇÃO (PUT)
export const criarRoupaValidator = z.object({
    name: z.string().min(4, "O nome deve ter pelo menos 4 caracteres."),
    size: z.string().min(1, "Informe o tamanho.").max(3, "O tamanho da roupa deve ter no máximo 3 caracteres."),
    price: z.number().positive("A roupa não pode ter preço negativo."),
    category: z.string().min(2, "Informe a categoria."),
    color: z.string().min(2, "Informe a cor."),
    cover: coverUrlSchema,
});

export const atualizarRoupaValidator = criarRoupaValidator.partial();
