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
import { notFoundHandler, errorHandler } from "./middlewares/errorHandler.js";

const app = express();

//PROTEÇÃO DO CABEÇALHO HTTP NA CAMADA DE ENTRADA
app.use(helmet());

//CORS: LIBERAÇÃO CONTROLADA DE CONSUMO EXTERNO
const allowedOrigins = process.env.CORS_ORIGIN
    ? process.env.CORS_ORIGIN.split(",").map((origin) => origin.trim()): "*"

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


//ROTA BASE - GET GERAL
app.get("/", (req: Request, res: Response) =>{
    res.status(200).send("REVEST");
});

//REGISTRAR AS ROTAS DE 'ROUPAS', 'CALÇADOS' E 'BOLSAS' NA APLICAÇÃO
app.use(roupaRouter);
app.use(calcadoRouter);
app.use(bolsaRouter);
app.use(authRoutes);

//REGISTRAR AS ROTAS DE ERROS
app.use(notFoundHandler);
app.use(errorHandler);

export default app;
