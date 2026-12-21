import type { Request, Response, NextFunction} from "express";
import "dotenv/config";
import jwt from "jsonwebtoken";
import type { JwtPayload } from "jsonwebtoken";
import { rlsStorage } from "../config/dbConnectPostgres.js";

//Entender a tipagem global do Request do Express para incluir o userId
declare global{
    namespace Express {
        interface Request{
            userId: string;
        }
    }
}


export function authMiddleware(req: Request, res: Response, next: NextFunction): void{
    //Captura do cabeçalho Authorization
    const authHeader = req.headers.authorization;
    if(!authHeader) {
        res.status(401).json({
            message: "Token de autenticação não fornecido."
        });
        return;
    }
    const parts = authHeader.split(" ")
    const [scheme, token] = parts;

    if(parts.length !== 2 || !scheme || scheme.toLowerCase() !== "bearer" || !token){
        res.status(401).json({
            message: "Token mal formatado. Use o padrão: Bearer <token>."
        });
        return;
    }
    // Associção com o JWT Authentication
    const jwtSecret = process.env.JWT_SECRET 

    if(!jwtSecret){
        console.error("JWT_SECRET não configurado");

        res.status(500).json({
            message: "Erro de configuração interna"
        })
        return;
    }
    try{
        const decoded =jwt.verify(token, jwtSecret) as JwtPayload |string;

        if (typeof decoded === "string" || !decoded.sub){
            res.status(401).json({
                message: "Token inválido."
            });
            return;
        }
        // Injetar o ID do usuário (decodee.sub) na requisição para ser utilizada no controlles seguintes
        req.userId = decoded.sub;

        // Propagar o userId para todos as chamadas da requisição
        rlsStorage.run(decoded.sub, ()=>{
            next();
        })

    

    }catch(error){
        res.status(401).json({
            message: "Token invalido ou expirado"
        })
    }



}

export function optionalAuthMiddleware(req: Request, res: Response, next: NextFunction): void {
    const authHeader = req.headers.authorization;
    if (!authHeader) {
        next();
        return;
    }

    const parts = authHeader.split(" ");
    const [scheme, token] = parts;
    const jwtSecret = process.env.JWT_SECRET;

    if (parts.length !== 2 || !scheme || scheme.toLowerCase() !== "bearer" || !token || !jwtSecret) {
        next();
        return;
    }

    try {
        const decoded = jwt.verify(token, jwtSecret) as JwtPayload | string;
        if (typeof decoded === "string" || !decoded.sub) {
            next();
            return;
        }
        req.userId = decoded.sub;
        rlsStorage.run(decoded.sub, () => {
            next();
        });
    } catch {
        next();
    }
}
