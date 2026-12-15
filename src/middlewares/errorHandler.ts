import type {Request, Response, NextFunction} from "express";
import { ZodError } from "zod";
import { AppErrors } from "../errors/appErrors.js";
import type { Prisma } from "../generated/prisma/client.js";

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

export function notFoundHandler(req: Request,res: Response, next: NextFunction): void{
    next( new AppErrors(`Rota não encontrada: ${req.method} ${req.originalUrl}`, 404))}

export function errorHandler(err:unknown, req: Request, res: Response, next:NextFunction): void{
    if(err instanceof AppErrors){
        res.status(err.statusCode).json({
            mensagem: err.message
        } satisfies ErrorReponseBody);

        return;
    }

    if(err instanceof SyntaxError && "status" in err && (err as {status?: number}).status === 400 && "body" in err){
        res.status(400).json({
            mensagem: "JSON invalido no campo da requisição"
        }satisfies ErrorReponseBody)
        return;
    }

    if(err instanceof ZodError){
        const errorsFormat = err.issues.map((issue) =>{
            campo: issue.path.join(".");
            mensagem: issue.message
        })};

        res.status(400).json({
            mensagem: "Erro de validação de dados.",
            error: errorsFormat,
        }satisfies ErrorReponseBody);
        return;
    }

    if(typeof err === "object" && err !== null ){
        const prismaErr = err as prismaError;

        if(prismaErr.code === "P2002"){
            const Target = prismaErr.meta?.target;
            const campo = Array.isArray(Target) ? Target.join(","): Target;

            res.status(409).json({
                mensagem: campo
                ? `Já existe um registro cadastrado com esse valor no campo: ${campo}`
                : "Já existe um registro cadastrado com esse valor."
            }satisfies ErrorReponseBody);
            }
}









