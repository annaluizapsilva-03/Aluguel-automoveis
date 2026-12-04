const mongoose = require('mongoose');

const produtoSchema = new mongoose.Schema({
    marca: {
        type: String,
        required: true
    },

    modelo: {
        type: String,
        required: true
    },

    ano: {
        type: Number,
        required: true
    },

    placa: {
        type: String,
        required: true,
        unique: true
    },

    identificacao: {
        type: String,
        required: true
    },

    proprietario: {
        type: String,
        required: true
    },

    valorDiaria: {
        type: Number,
        required: true,
        min: 0
    },

    imagem: {
        type: String,
        required: true
    }

}, { timestamps: true });

module.exports = mongoose.model('Produto', produtoSchema);