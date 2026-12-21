import "dotenv/config";
import express from "express";
import type { Request, Response } from "express";
import Roupa from "./models/Roupa.js"
import roupaRouter from "./routes/roupaRoutes.js"
import calcadoRouter from "./routes/calcadoRoutes.js"
import bolsaRouter from "./routes/bolsaRoutes.js"
import { swaggerDocument } from "./docs/swagger.js";
import swaggerUi from "swagger-ui-express";
import authRoutes from "./routes/authRoutes.js";
import cors from "cors";
import helmet from "helmet";
import { resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { notFoundHandler, errorHandler } from "./middlewares/errorHandler.js";

const app = express();

//PROTEÇÃO DO CABEÇALHO HTTP NA CAMADA DE ENTRADA
app.use(
    helmet({
        crossOriginResourcePolicy: { policy: "cross-origin" },
    })
);

//CORS: LIBERAÇÃO CONTROLADA DE CONSUMO EXTERNO (suporta "*" como string ou lista separada por vírgula)
const rawCorsOrigin = process.env.CORS_ORIGIN?.trim();
const allowedOrigins =
    !rawCorsOrigin || rawCorsOrigin === "*"
        ? "*"
        : rawCorsOrigin
              .split(",")
              .map((origin) => origin.trim())
              .filter(Boolean);

app.use(
    cors({
        origin: allowedOrigins,
        methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
        allowedHeaders: ["Content-Type", "Authorization"],
    })
);

//MIDDLEWARE
app.use(express.json());
app.set("json spaces", 2);


//ROTA DA DOCUMENTAÇÃO
app.use("/docs", swaggerUi.serve, swaggerUi.setup(swaggerDocument))


//REGISTRAR AS ROTAS DE 'ROUPAS', 'CALÇADOS' E 'BOLSAS' NA APLICAÇÃO
app.use(roupaRouter);
app.use(calcadoRouter);
app.use(bolsaRouter);
app.use(authRoutes);

//SERVIR O FRONTEND GERADO PELO VITE (frontend/dist)
const frontendDistPath = resolve(dirname(fileURLToPath(import.meta.url)), "../frontend/dist");
app.use(express.static(frontendDistPath));

//ROTAS DO REACT ROUTER: permite abrir/atualizar páginas internas diretamente
app.get(
    ["/colecao", "/sobre", "/conta", "/checkout", "/produto/:id", "/produto/:tipo/:id"],
    (_req: Request, res: Response) => {
        res.sendFile(resolve(frontendDistPath, "index.html"));
    }
);

//REGISTRAR AS ROTAS DE ERROS
app.use(notFoundHandler);
app.use(errorHandler);

export default app;
