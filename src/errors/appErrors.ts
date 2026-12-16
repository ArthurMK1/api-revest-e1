// Classe representar erros opercaionais/HTTP Contolados pela aplicação

export class AppErrors extends Error{
    public readonly statusCode: number; 
    public readonly isOperacional: boolean;

    constructor(mensagem: string, statusCode =400){
        super(mensagem);

        this.statusCode = statusCode;
        this.isOperacional = true;
        this.name = "AppErrors"

        Error.captureStackTrace(this, this.constructor)
    }
    
}