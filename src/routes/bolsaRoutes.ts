import { Router } from "express";
import BolsaController from "../controllers/bolsasController.js";
import { PostgresBolsaRepository } from "../repositories/PostgresBolsaRepository.js";
import { validarDados } from "../middlewares/dataValidator.js";
import { authMiddleware } from "../middlewares/authMiddleware.js";
import {
    atualizarBolsaValidator,
    criarBolsaValidator,
} from "../validators/bolsaValidator.js";

const router = Router();
const bolsaRepository = new PostgresBolsaRepository();
const bolsaController = new BolsaController(bolsaRepository);

router.get("/bolsas", (req, res) => bolsaController.listar(req, res));
router.get("/bolsas/busca", (req, res) => bolsaController.buscarPorFiltro(req, res));
router.get("/bolsas/:id", (req, res) => bolsaController.buscarPorId(req, res));

router.post("/bolsas", authMiddleware, validarDados(criarBolsaValidator), (req, res) =>
    bolsaController.cadastrar(req, res)
);
router.put("/bolsas/:id", authMiddleware, validarDados(criarBolsaValidator), (req, res) =>
    bolsaController.atualizaTodos(req as any, res)
);
router.patch("/bolsas/:id", authMiddleware, validarDados(atualizarBolsaValidator), (req, res) =>
    bolsaController.atualizaParcial(req as any, res)
);
router.delete("/bolsas/:id", authMiddleware, (req, res) =>
    bolsaController.deletar(req as any, res)
);

export default router;
