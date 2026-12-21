import type { Request, Response } from "express";
import type {
    BolsaDTO,
    FiltroBolsaDTO,
    IBolsaRepository,
} from "../repositories/IBolsaRepository.js";

class BolsaController {
    private bolsaRepository: IBolsaRepository;

    constructor(bolsaRepository: IBolsaRepository) {
        this.bolsaRepository = bolsaRepository;
    }

    async listar(req: Request, res: Response) {
        try {
            const lista = await this.bolsaRepository.listar();
            res.status(200).json(lista);
        } catch {
            res.status(500).json({ mensagem: "Erro ao buscar bolsas." });
        }
    }

    async buscarPorId(req: Request<{ id: string }>, res: Response) {
        try {
            const { id } = req.params;
            const encontrada = await this.bolsaRepository.buscarPorId(id);

            if (!encontrada) {
                res.status(404).json({ mensagem: "Bolsa não encontrada." });
                return;
            }

            res.status(200).json(encontrada);
        } catch {
            res.status(500).json({ mensagem: "Erro ao buscar bolsa por ID." });
        }
    }

    async buscarPorFiltro(req: Request, res: Response) {
        try {
            const { nome, categoria, cor, tamanho, preco } = req.query;
            const filtro: FiltroBolsaDTO = {};

            if (nome) filtro.nome = String(nome);
            if (categoria) filtro.categoria = String(categoria);
            if (cor) filtro.cor = String(cor);
            if (tamanho) filtro.tamanho = String(tamanho);
            if (preco) filtro.preco = String(preco);

            const filtradas = await this.bolsaRepository.buscarPorFiltro(filtro);
            res.status(200).json(filtradas);
        } catch {
            res.status(500).json({ mensagem: "Erro ao filtrar bolsas." });
        }
    }

    async cadastrar(req: Request<{}, {}, BolsaDTO>, res: Response) {
        try {
            const nova = await this.bolsaRepository.cadastrar(req.body);
            res.status(201).json({
                mensagem: "Bolsa cadastrada com sucesso!",
                bolsa: nova,
            });
        } catch {
            res.status(500).json({ mensagem: "Erro ao cadastrar bolsa." });
        }
    }

    async atualizaTodos(req: Request<{ id: string }, {}, BolsaDTO>, res: Response) {
        try {
            const { id } = req.params;
            const atualizada = await this.bolsaRepository.atualizaTodos(id, req.body);
            if (!atualizada) {
                res.status(404).json({ mensagem: "Bolsa não encontrada!" });
                return;
            }
            res.status(200).json({
                mensagem: "Bolsa atualizada com sucesso!",
                bolsa: atualizada,
            });
        } catch {
            res.status(500).json({ mensagem: "Erro ao atualizar bolsa." });
        }
    }

    async atualizaParcial(req: Request<{ id: string }, {}, Partial<BolsaDTO>>, res: Response) {
        try {
            const { id } = req.params;
            const atualizada = await this.bolsaRepository.atualizaParcial(id, req.body);
            if (!atualizada) {
                res.status(404).json({ mensagem: "Bolsa não encontrada!" });
                return;
            }
            res.status(200).json({
                mensagem: "Bolsa atualizada com sucesso!",
                bolsa: atualizada,
            });
        } catch {
            res.status(500).json({ mensagem: "Erro ao atualizar parcialmente a bolsa!" });
        }
    }

    async deletar(req: Request<{ id: string }>, res: Response) {
        try {
            const { id } = req.params;
            const deletada = await this.bolsaRepository.deletar(id);
            if (!deletada) {
                res.status(404).json({ mensagem: "Bolsa não encontrada!" });
                return;
            }
            res.status(200).json({ mensagem: "Bolsa removida com sucesso!" });
        } catch {
            res.status(500).json({ mensagem: "Erro ao remover bolsa!" });
        }
    }
}

export default BolsaController;
