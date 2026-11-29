const mongoose = require('mongoose');

const vinculoSchema = new mongoose.Schema({
    entidadeEmpregadora: {
        type: String,
        required: true,
        trim: true
    },

    rendimento: {
        type: Number,
        required: true,
        min: 0
    }
}, { _id: false });

const clienteSchema = new mongoose.Schema({
    nome: {
        type: String,
        required: true,
        trim: true
    },

    cpf: {
        type: String,
        required: true,
        unique: true,
        trim: true
    },

    rg: {
        type: String,
        required: true
    },

    endereco: {
        type: String,
        required: true
    },

    profissao: {
        type: String,
        required: true
    },

    vinculos: {
        type: [vinculoSchema],
        default: [],
        validate: {
            validator: lista => lista.length <= 3,
            message: 'O cliente pode ter no máximo três vínculos.'
        }
    }

}, { timestamps: true });

module.exports = mongoose.model('Cliente', clienteSchema);