export interface CalcadoDTO {
    id?: string;
    name: string;
    category: string;
    size: string;
    color: string;
    price: number;
    cover: string | undefined;
}

export interface FiltroCalcadoDTO {
    nome?: string;
    categoria?: string;
    cor?: string;
    tamanho?: string;
    preco?: string;
}

export interface ICalcadoRepository {
    listar(): Promise<CalcadoDTO[]>;
    buscarPorId(id: string): Promise<CalcadoDTO | null>;
    buscarPorFiltro(filtros: FiltroCalcadoDTO): Promise<CalcadoDTO[]>;
    cadastrar(dados: CalcadoDTO): Promise<CalcadoDTO>;
    atualizaTodos(id: string, dados: CalcadoDTO): Promise<CalcadoDTO | null>;
    atualizaParcial(id: string, dados: Partial<CalcadoDTO>): Promise<CalcadoDTO | null>;
    deletar(id: string): Promise<boolean>;
}
