export interface BolsaDTO {
    id?: string;
    name: string;
    category: string;
    size: string;
    color: string;
    price: number;
    cover: string | undefined;
}

export interface FiltroBolsaDTO {
    nome?: string;
    categoria?: string;
    cor?: string;
    tamanho?: string;
    preco?: string;
}

export interface IBolsaRepository {
    listar(): Promise<BolsaDTO[]>;
    buscarPorId(id: string): Promise<BolsaDTO | null>;
    buscarPorFiltro(filtros: FiltroBolsaDTO): Promise<BolsaDTO[]>;
    cadastrar(dados: BolsaDTO): Promise<BolsaDTO>;
    atualizaTodos(id: string, dados: BolsaDTO): Promise<BolsaDTO | null>;
    atualizaParcial(id: string, dados: Partial<BolsaDTO>): Promise<BolsaDTO | null>;
    deletar(id: string): Promise<boolean>;
}
