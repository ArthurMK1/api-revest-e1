import { Router } from 'express';

//IMPORTA O CONTROLLER DE LIVROS
import RoupaController from '../controllers/roupasController.js';
import type { IRoupaRepository } from '../repositories/IRoupaRepository.js';
import { MongoRoupaRepository } from '../repositories/MongoRoupaRepository.js';
import { PostgresRoupaRepository } from '../repositories/PostgresRoupaRepository.js';


//IMPORTA O MIDDLEWARE (VALIDAÇÃO DE DADOS)
import { validarDados } from '../middlewares/dataValidator.js';
import { authMiddleware, optionalAuthMiddleware } from '../middlewares/authMiddleware.js';

//IMPORTA OS SCHEMAS DO ZOD (VALIDADOR)
import { criarRoupaValidator, atualizarRoupaValidator } from '../validators/roupaValidator.js';


//INICIALIZAR O GERENCIADOR DE ROTAS DO EXPRESS
const router = Router();


//INJEÇÃO DE DEPENDÊNCIA: INSTANCIA O REPOSITÓRIO POSTGRES POR PADRÃO (CASE-INSENSITIVE)
const dbType = (process.env.DB_TYPE || "postgres").toLowerCase();
const roupaRepository: IRoupaRepository =
    dbType === "mongo"
    ? new MongoRoupaRepository()
    : new PostgresRoupaRepository();

const roupaController = new RoupaController(roupaRepository);


//CRIAÇÃO DE ROTAS DA ENTIDADE ROUPA

//1° - ROTAS FIXAS E DE BUSCA (autenticação opcional para leitura RLS quando logado)
router.get("/roupas", optionalAuthMiddleware, (req, res) => roupaController.listar(req, res));
router.get("/roupas/busca", optionalAuthMiddleware, (req, res) => roupaController.buscarPorFiltro(req, res));

//2° - ROTAS DE BUSCA COM PARÂMETRO DINÂMICO
router.get("/roupas/:id", optionalAuthMiddleware, (req, res) => roupaController.buscarPorId(req as any, res));

//3° - ROTAS DE ESCRITA E REMOÇÃO (ESTÁTICAS E DINÂMICAS)
router.post("/roupas",authMiddleware, validarDados(criarRoupaValidator), (req, res) => roupaController.cadastrar(req, res));
router.put("/roupas/:id",authMiddleware, validarDados(criarRoupaValidator), (req, res) => roupaController.atualizaTodos(req as any, res));
router.patch("/roupas/:id",authMiddleware, validarDados(atualizarRoupaValidator), (req, res) => roupaController.atualizaParcial(req as any, res));
router.delete("/roupas/:id",authMiddleware, (req, res) => roupaController.deletar(req as any, res));

//EXPORTA AS ROTAS CONFIGURADAS PARA SEREM USADAS NO APP.TS
export default router;