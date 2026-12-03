import "dotenv/config";
import app from './src/app.js';
import connectInDatabase from "./src/config/dbConnectMongo.js";
import prisma from "./src/config/dbConnectPostgres.js"

const port = process.env.PORT || 3000;
const dbType = (process.env.DB_TYPE || "postgres").toLocaleLowerCase();   // processar a variavel DB_TYPE


async function InitializeServer() {
    try{
        if(dbType === "postgres"){
        await prisma.$connect();
        console.log("Conexão com o PostgreSQL realizado com sucesso!");
        }else{
        const conexao = await connectInDatabase();

        console.log("Conexão com o MongoDB realizada com sucesso!");

        conexao.on("error", (erro) => {
            console.error("Erro ao conectar com o MongoDB:", erro);
        });
        }

        app.listen(port, () => {
            console.log("Servidor em execução...");
            });
        } catch (erro) {
        console.error("Falha ao inicializar o servidor ou banco de dados:", erro);
        process.exit(1);
        }}


InitializeServer()
        

// async function InitializeServer(){

//     try{
//         const connection = await connectInDatabase();

//         console.log("Conexão com o MongoDB realizada com sucesso!")

//         connection.on("error", (erro) => {
//             console.error("Erro ao conectar com o MongoDB:", erro);
//         });


//     app.listen(port, () => {
//         console.log(`Servidor local rodando na porta:  ${port}`);
//     });

//     } catch (erro) {
//         console.error("Falha ao inicializar o servidor ou banco de dados: ", erro)

//         process.exit(1);
//     }

// }


// PORT=3000
// DB_CONNECTION_STRING=mongodb+srv://arthurluismk_db_user:coSIEHjaDY5b2vAG@cluster0.ayzyokp.mongodb.net/Revest