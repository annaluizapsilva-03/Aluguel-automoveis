const mongoose = require('mongoose');

const Usuario = require('./Usuario');
const { PERFIL, TIPO_AGENTE } = require('../utils/constantes');
const { cnpjValido, somenteDigitos } = require('../utils/validacao');

const agenteSchema = new mongoose.Schema({
    cnpj: {
        type: String,
        required: [true, 'O CNPJ é obrigatório.'],
        unique: true,
        sparse: true,
        set: somenteDigitos,
        validate: {
            validator: cnpjValido,
            message: 'Informe um CNPJ válido.'
        }
    },

    endereco: {
        type: String,
        required: [true, 'O endereço é obrigatório.'],
        trim: true
    },

    tipo: {
        type: String,
        required: [true, 'Informe se o agente é uma empresa ou um banco.'],
        enum: {
            values: Object.values(TIPO_AGENTE),
            message: 'O tipo do agente deve ser Empresa ou Banco.'
        }
    }
});

agenteSchema.methods.ehBanco = function ehBanco() {
    return this.tipo === TIPO_AGENTE.BANCO;
};

module.exports = Usuario.discriminators && Usuario.discriminators.Agente
    ? Usuario.discriminators.Agente
    : Usuario.discriminator('Agente', agenteSchema, { value: PERFIL.AGENTE });
