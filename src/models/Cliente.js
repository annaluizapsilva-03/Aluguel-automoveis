const mongoose = require('mongoose');

const Usuario = require('./Usuario');
const { PERFIL, MAX_VINCULOS } = require('../utils/constantes');
const { cpfValido, somenteDigitos } = require('../utils/validacao');

// Rendimento associado a uma entidade empregadora (classe "Rendimento").
const rendimentoSchema = new mongoose.Schema({
    entidadeEmpregadora: {
        type: String,
        required: [true, 'Informe a entidade empregadora.'],
        trim: true
    },

    valor: {
        type: Number,
        required: [true, 'Informe o rendimento.'],
        min: [0, 'O rendimento não pode ser negativo.']
    }
}, { _id: false });

const clienteSchema = new mongoose.Schema({
    cpf: {
        type: String,
        required: [true, 'O CPF é obrigatório.'],
        unique: true,
        sparse: true,
        set: somenteDigitos,
        validate: {
            validator: cpfValido,
            message: 'Informe um CPF válido.'
        }
    },

    rg: {
        type: String,
        required: [true, 'O RG é obrigatório.'],
        trim: true
    },

    endereco: {
        type: String,
        required: [true, 'O endereço é obrigatório.'],
        trim: true
    },

    profissao: {
        type: String,
        required: [true, 'A profissão é obrigatória.'],
        trim: true
    },

    // RN06: no máximo três vínculos empregatícios/rendimentos por cliente.
    rendimentos: {
        type: [rendimentoSchema],
        default: [],
        validate: {
            validator: lista => lista.length <= MAX_VINCULOS,
            message: `O cliente pode ter no máximo ${MAX_VINCULOS} vínculos de rendimento.`
        }
    }
});

clienteSchema.virtual('rendaTotal').get(function rendaTotal() {
    return (this.rendimentos || []).reduce((soma, r) => soma + (r.valor || 0), 0);
});

module.exports = Usuario.discriminators && Usuario.discriminators.Cliente
    ? Usuario.discriminators.Cliente
    : Usuario.discriminator('Cliente', clienteSchema, { value: PERFIL.CLIENTE });
