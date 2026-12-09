//IMPORTAÇÕES
import { Router } from "express";
import { PostgresUserRepository } from "../repositories/PostgresUsersRepository.js";
import { AuthController } from "../controllers/authController.js";

const authRoutes = Router();

const userRepository = new PostgresUserRepository();
const authController = new AuthController(userRepository);

authRoutes.post("/register", authController.register) ;
authRoutes.post("/login", authController.login)
export default authRoutes;