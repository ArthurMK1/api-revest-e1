import type {Request, Response} from "express";
import bcrypt from "bcrypt";
import type { IUserRepository } from "../repositories/IUserRepository.js";


// Classe responsavel pelas operações de AUTENCICAÇÃO/CADASTRO de usuarios

export class AuthController {
    private userRepository: IUserRepository;    //Referência privada do repositorio de usuario

    constructor(userRepository: IUserRepository){   // Recebe o repositorio via injeçãon
        this.userRepository = userRepository;      //Armazena o repositorio na instancia da classe
    };

    register = async (req: Request, res: Response): Promise<Response> =>{
        try{
            const{name, email, password }= req.body;

            if(!name || !email || !password){
                return res.status(200).json({message: "Nome, email e senha são obrigatórios"});
            };
            if(password.length <6){
                return res.status(200).json({message: "A senha deve ter pelo menos 6 caracteres."})
            };
            const patternEmail = String(email).trim().toLowerCase(); // Padronização do email sem espaços e em minusculos
            const userAlreadyExists = await this.userRepository.findByEmail(patternEmail); // Busca se caso o email ja  foi usado
            if(userAlreadyExists){
                res.status(400).json({
                    message: "Usuario já cadastrado"
                });
            };
            const saltRounds = 10
            const passwordHash = await bcrypt.hash(password, saltRounds); //salva no banco a senha criptografada
            const createdUser = await this.userRepository.create({
                name:String(name).trim(),
                email: patternEmail,
                password: passwordHash,
            });
            return res.status(201).json({
                message: "Usuario criado com sucesso.",
                user:{
                    id: createdUser.id,
                    name: createdUser.name,
                    email: createdUser.email,
                    createdAt: createdUser.createAt
                }
            })
        }catch(error){
            console.error("erro ao Cadastrar usuário:", error);
            return res.status(500).json({message: "Erro interno ao cadatrar usuário."})

        };
    };
};