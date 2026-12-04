const mongoose = require('mongoose');

const { normalizarPlaca, placaValida } = require('../utils/validacao');

const anoLimite = () => new Date().getFullYear() + 1;

const automovelSchema = new mongoose.Schema({
    marca: {
        type: String,
        required: [true, 'A marca é obrigatória.'],
        trim: true
    },

    modelo: {
        type: String,
        required: [true, 'O modelo é obrigatório.'],
        trim: true
    },

    ano: {
        type: Number,
        required: [true, 'O ano é obrigatório.'],
        min: [1950, 'Informe um ano a partir de 1950.'],
        validate: [
            {
                validator: Number.isInteger,
                message: 'O ano deve ser um número inteiro.'
            },
            {
                validator: valor => valor <= anoLimite(),
                message: 'O ano não pode estar no futuro distante.'
            }
        ]
    },

    placa: {
        type: String,
        required: [true, 'A placa é obrigatória.'],
        unique: true,
        set: normalizarPlaca,
        validate: {
            validator: placaValida,
            message: 'Informe uma placa válida (ex.: ABC1D23 ou ABC1234).'
        }
    },

    // "Matrícula ou identificador do veículo" (ex.: RENAVAM).
    matricula: {
        type: String,
        required: [true, 'A matrícula/identificador do veículo é obrigatória.'],
        unique: true,
        trim: true
    },

    // Proprietário atual: um Cliente, uma Empresa ou um Banco (Cliente/Agente
    // são ambos documentos da coleção "usuarios").
    proprietario: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Usuario',
        required: [true, 'O proprietário do automóvel é obrigatório.']
    },

    cadastradoPor: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Usuario',
        required: true
    },

    // Funcionalidades adicionais (não exigidas pelo enunciado).
    valorDiaria: {
        type: Number,
        default: 0,
        min: [0, 'O valor da diária não pode ser negativo.']
    },

    imagem: {
        type: String,
        trim: true,
        default: '',
        validate: {
            validator: valor => !valor || /^https?:\/\/\S+$/i.test(valor),
            message: 'A imagem deve ser uma URL iniciada por http:// ou https://.'
        }
    }
}, {
    timestamps: { createdAt: 'criadoEm', updatedAt: 'atualizadoEm' },
    collection: 'automoveis'
});

module.exports = mongoose.models.Automovel || mongoose.model('Automovel', automovelSchema);
