import type { Request, Response } from "express";
import type {
    CalcadoDTO,
    FiltroCalcadoDTO,
    ICalcadoRepository,
} from "../repositories/ICalcadoRepository.js";

class CalcadoController {
    private calcadoRepository: ICalcadoRepository;

    constructor(calcadoRepository: ICalcadoRepository) {
        this.calcadoRepository = calcadoRepository;
    }

    async listar(req: Request, res: Response) {
        try {
            const lista = await this.calcadoRepository.listar();
            res.status(200).json(lista);
        } catch {
            res.status(500).json({ mensagem: "Erro ao buscar calçados." });
        }
    }

    async buscarPorId(req: Request<{ id: string }>, res: Response) {
        try {
            const { id } = req.params;
            const encontrado = await this.calcadoRepository.buscarPorId(id);

            if (!encontrado) {
                res.status(404).json({ mensagem: "Calçado não encontrado." });
                return;
            }

            res.status(200).json(encontrado);
        } catch {
            res.status(500).json({ mensagem: "Erro ao buscar calçado por ID." });
        }
    }

    async buscarPorFiltro(req: Request, res: Response) {
        try {
            const { nome, categoria, cor, tamanho, preco } = req.query;
            const filtro: FiltroCalcadoDTO = {};

            if (nome) filtro.nome = String(nome);
            if (categoria) filtro.categoria = String(categoria);
            if (cor) filtro.cor = String(cor);
            if (tamanho) filtro.tamanho = String(tamanho);
            if (preco) filtro.preco = String(preco);

            const filtrados = await this.calcadoRepository.buscarPorFiltro(filtro);
            res.status(200).json(filtrados);
        } catch {
            res.status(500).json({ mensagem: "Erro ao filtrar calçados." });
        }
    }

    async cadastrar(req: Request<{}, {}, CalcadoDTO>, res: Response) {
        try {
            const novo = await this.calcadoRepository.cadastrar(req.body);
            res.status(201).json({
                mensagem: "Calçado cadastrado com sucesso!",
                calcado: novo,
            });
        } catch {
            res.status(500).json({ mensagem: "Erro ao cadastrar calçado." });
        }
    }

    async atualizaTodos(req: Request<{ id: string }, {}, CalcadoDTO>, res: Response) {
        try {
            const { id } = req.params;
            const atualizado = await this.calcadoRepository.atualizaTodos(id, req.body);
            if (!atualizado) {
                res.status(404).json({ mensagem: "Calçado não encontrado!" });
                return;
            }
            res.status(200).json({
                mensagem: "Calçado atualizado com sucesso!",
                calcado: atualizado,
            });
        } catch {
            res.status(500).json({ mensagem: "Erro ao atualizar calçado." });
        }
    }

    async atualizaParcial(req: Request<{ id: string }, {}, Partial<CalcadoDTO>>, res: Response) {
        try {
            const { id } = req.params;
            const atualizado = await this.calcadoRepository.atualizaParcial(id, req.body);
            if (!atualizado) {
                res.status(404).json({ mensagem: "Calçado não encontrado!" });
                return;
            }
            res.status(200).json({
                mensagem: "Calçado atualizado com sucesso!",
                calcado: atualizado,
            });
        } catch {
            res.status(500).json({ mensagem: "Erro ao atualizar parcialmente o calçado!" });
        }
    }

    async deletar(req: Request<{ id: string }>, res: Response) {
        try {
            const { id } = req.params;
            const deletado = await this.calcadoRepository.deletar(id);
            if (!deletado) {
                res.status(404).json({ mensagem: "Calçado não encontrado!" });
                return;
            }
            res.status(200).json({ mensagem: "Calçado removido com sucesso!" });
        } catch {
            res.status(500).json({ mensagem: "Erro ao remover calçado!" });
        }
    }
}

export default CalcadoController;
