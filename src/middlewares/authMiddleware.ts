import type { Request, Response, NextFunction} from "express";
import jwt from "jsonwebtoken";
import type { JwtPayload } from "jsonwebtoken";

//Entender a tipagem global do Request do Express para incluir o userId
declare global{
    namespace Express {
        interface Request{
            userId?: string;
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
}
