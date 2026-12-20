import { Router } from "express";
import CalcadoController from "../controllers/calcadosController.js";
import { PostgresCalcadoRepository } from "../repositories/PostgresCalcadoRepository.js";
import { validarDados } from "../middlewares/dataValidator.js";
import { authMiddleware } from "../middlewares/authMiddleware.js";
import {
    atualizarCalcadoValidator,
    criarCalcadoValidator,
} from "../validators/calcadoValidator.js";

const router = Router();
const calcadoRepository = new PostgresCalcadoRepository();
const calcadoController = new CalcadoController(calcadoRepository);

router.get("/calcados", (req, res) => calcadoController.listar(req, res));
router.get("/calcados/busca", (req, res) => calcadoController.buscarPorFiltro(req, res));
router.get("/calcados/:id", (req, res) => calcadoController.buscarPorId(req, res));

router.post("/calcados", authMiddleware, validarDados(criarCalcadoValidator), (req, res) =>
    calcadoController.cadastrar(req, res)
);
router.put("/calcados/:id", authMiddleware, validarDados(criarCalcadoValidator), (req, res) =>
    calcadoController.atualizaTodos(req as any, res)
);
router.patch("/calcados/:id", authMiddleware, validarDados(atualizarCalcadoValidator), (req, res) =>
    calcadoController.atualizaParcial(req as any, res)
);
router.delete("/calcados/:id", authMiddleware, (req, res) =>
    calcadoController.deletar(req as any, res)
);

export default router;
