import type {Request, Response, NextFunction} from "express";
import { ZodError } from "zod";
import { AppErrors } from "../errors/appErrors.js";
import type { Prisma } from "../generated/prisma/client.js";
import { error } from "node:console";

// Cpntrato de padromnização de respostas de erros relacionadas ao ZOD
interface ErrorReponseBody{
    mensagem: string;
    error?: Array<{
        campo: string;
        mensagem: string;
    }>;
    
}

// Cpntrato de padromnização de respostas de erros relacionadas ao PLISMA
interface prismaError{
    code?: string;  //ex: "P2025", "P2003"...
    name?: string;  //ex: "PrismaClientVAlidationError", "TokenExpiredError"
    meta?: { //Metadados retornados pelo Banco
    target?: string[];
    field_name?: string;
};
    cause?: string;  // Motivo detalhado retornados pelo Prisma
}

export function notFoundHandler(req: Request, res: Response, next: NextFunction): void{
    next( new AppErrors(`Rota não encontrada: ${req.method} ${req.originalUrl}`, 404))}

export function errorHandler(err:unknown, req: Request, res: Response, next:NextFunction): void{
    if(err instanceof AppErrors){
        res.status(err.statusCode).json({
            mensagem: err.message,
        } satisfies ErrorReponseBody);

        return;
    }

    if(err instanceof SyntaxError && "status" in err && (err as {status?: number}).status === 400 && "body" in err){
        res.status(400).json({
            mensagem: "JSON invalido no campo da requisição"
        }satisfies ErrorReponseBody);
        
        return;
    }

    if(err instanceof ZodError){
        const errorsFormat = err.issues.map((issue) => ({
            campo: issue.path.join("."),
            mensagem: issue.message,
        }));

        res.status(400).json({
            mensagem: "Erro de validação de dados.",
            error: errorsFormat,
        }satisfies ErrorReponseBody);
        return;
    }

    if(typeof err === "object" && err !== null ){
        const prismaErr = err as prismaError;

        //P2002: Código do prisma para violação de chave única (@unique) - Ex.: Email já cadastrado
        if(prismaErr.code === "P2002"){
            const Target = prismaErr.meta?.target;
            const campo = Array.isArray(Target) ? Target.join(","): Target;

            res.status(409).json({
                mensagem: campo
                ? `Já existe um registro cadastrado com esse valor no campo: ${campo}`
                : "Já existe um registro cadastrado com esse valor."
            }satisfies ErrorReponseBody);

            return;
         }

         //P2025: Código do prisma quando um registro não é encontrado em update/delete
         if(prismaErr.code == "P2025") {
            res.status(404).json({
                mensagem: "Registro não encontrado no banco de dados."
            } satisfies ErrorReponseBody);

            return;
         }

         //P2003: Código do prisma para falha de integridade referencial
         if(prismaErr.code == "P2003"){
            res.status(400).json({
                mensagem: "Operação inválida: referência a um registro inexistente."
            } satisfies ErrorReponseBody);

            return;
         }

         //P2023: Código do prisma para tipo de dado inválido na consulta ao banco de dados
         if(
            prismaErr.code == "P2023" ||
            prismaErr.name == "PrismaClientValidationError"
         ){
            res.status(400).json({
                mensagem: "Formato de indetificador ou parâmetro inválido."
            } satisfies ErrorReponseBody);
            
            return;
         }

         //JWT - Verifica se é um erro de expiração do Token do JWT
         if(prismaErr.name == "TokenExpiredError"){
            res.status(401).json({
                mensagem: "Token expirado. Faça login novamente."
            } satisfies ErrorReponseBody);

            return;
         }

         //JWT - Verifica erros no token do JWT (adulteração ou malformação)
         if(prismaErr.name == "JsonWebTokenError"){
            res.status(401).json({
                mensagem: "Token de autenticação inválido."
            } satisfies ErrorReponseBody);

            return;
         }
    }

    //Fallback Final - qualquer erro inesperado não tratado acima cairá aqui
    console.log("[ERRO NÃO TRATADO]:", error);

    res.status(500).json({
        mensagem: "Erro interno do servidor."
    } satisfies ErrorReponseBody)
    
}