require('dotenv').config();

const mongoose = require('mongoose');
const MongoStore = require('connect-mongo');

const conectarBanco = require('./config/database');
const criarApp = require('./app');

async function iniciar() {
    await conectarBanco();

    // Sessões persistidas no MongoDB (coleção "sessions").
    const store = MongoStore.create({
        client: mongoose.connection.getClient(),
        collectionName: 'sessions',
        ttl: 60 * 60 * 8
    });

    const app = criarApp({ store });
    const porta = process.env.PORT || 3000;

    const servidor = app.listen(porta, () => {
        console.log(`Servidor iniciado em http://localhost:${porta}`);
    });

    const encerrar = async () => {
        servidor.close();
        await mongoose.disconnect();
        process.exit(0);
    };

    process.on('SIGINT', encerrar);
    process.on('SIGTERM', encerrar);
}

iniciar().catch(erro => {
    console.error('Erro ao iniciar a aplicação:', erro.message);
    process.exit(1);
});
