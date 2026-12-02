const mongoose = require('mongoose');

async function conectarBanco() {
    const uri = process.env.MONGODB_URI;

    if (!uri) {
        throw new Error('A variável MONGODB_URI não foi definida no .env.');
    }

    mongoose.connection.on('disconnected', () => {
        console.warn('MongoDB desconectado.');
    });

    mongoose.connection.on('error', erro => {
        console.error('Erro na conexão com o MongoDB:', erro.message);
    });

    await mongoose.connect(uri, {
        serverSelectionTimeoutMS: 5000
    });

    console.log(`Conectado ao MongoDB (${mongoose.connection.name})!`);
}

module.exports = conectarBanco;
