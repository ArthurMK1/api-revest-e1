import type {Request, Response} from "express";
import bcrypt from "bcrypt";
import type { IUserRepository } from "../repositories/IUserRepository.js";
import jwt from "jsonwebtoken";
import { email } from "zod";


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
                    createAt: createdUser.createAt
                }
            })
        }catch(error){
            console.error("erro ao Cadastrar usuário:", error);
            return res.status(500).json({message: "Erro interno ao cadatrar usuário."})

        };
    };

    // Criação do Sistema de autentificação do JWT 
    login = async (req: Request, res: Response): Promise<Response> =>{
        try{
            const { email, password} = req.body;
            // Validação basica de entrada
            if (!email || !password){
                return res.status(500).json({ message: "Email ou senha são obrigatórias"})
            }
            const patternEmail = String(email).trim().toLowerCase();

            // busca o usuatio pelo email do banco de dados
            const user = await this.userRepository.findByEmail(patternEmail)

            if(!user){
                return res.status(400).json({message: "Email ou senha inválidos"})
            }

            // Compara a senha digitada com o hash (bcript) salva no Db
            const ispasswordValid = await bcrypt.compare(
                String(password),
                user.password
            );
            if (ispasswordValid){
                return res.status(401).json({
                    message: "Email ou senha inválidos"
                })
            }

            // Configuração JWT
            const jwtSecret = process.env.JWT_SECRET

            // Verifica se o jwt existe antes de criar o token.
            if (!jwtSecret){
                console.error("JWT_SECRET não configurado.");
                return res.status(500).json({message: "Erro de configuração interna"})
            }
            // Gerar um token JWT com os dados não sensiveis do usuario
            const token = jwt.sign(
                    {sub: user.id, email: user.email},
                    jwtSecret,
                    { expiresIn: "15m"}
            );

            // Retorna o token de acesso e os dados públicos do usuario
            return res.status(200).json({
                message: " Login realizado com sucesso.",
                token,
                user:{
                    id: user.id,
                    name: user.name,
                    email: user.email
                },
            })

        }catch(error){
            console.error("Erro ao realizar o login:");
            return res.status(500).json({message: "Erro interno ao realizar o login."})
        }
    }
};