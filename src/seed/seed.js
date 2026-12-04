// Popula o banco com dados de exemplo (usuários, automóveis, pedidos,
// avaliações e um contrato de crédito), passando pelas mesmas regras de negócio
// da aplicação.
//
//   npm run seed             -> só popula se o banco estiver vazio
//   npm run seed -- --limpar -> apaga os dados do sistema e popula novamente
//
// Senha de todos os usuários de exemplo: senha1234

require('dotenv').config();

const mongoose = require('mongoose');

const conectarBanco = require('../config/database');
const {
    Usuario,
    Cliente,
    Agente,
    Automovel,
    PedidoAluguel,
    AvaliacaoFinanceira,
    ContratoCredito
} = require('../models');
const pedidoService = require('../services/pedidoService');
const contratoService = require('../services/contratoService');

const SENHA_PADRAO = 'senha1234';

function daqui(dias) {
    const d = new Date(Date.now() + dias * 86400000);
    return d.toISOString().slice(0, 10);
}

async function limpar() {
    await Promise.all([
        ContratoCredito.deleteMany({}),
        AvaliacaoFinanceira.deleteMany({}),
        PedidoAluguel.deleteMany({}),
        Automovel.deleteMany({}),
        Usuario.deleteMany({})
    ]);
}

async function popular() {
    const senhaHash = await Usuario.gerarHash(SENHA_PADRAO);

    const banco = await Agente.create({
        nome: 'Banco Horizonte S.A.',
        email: 'banco@alugo.com',
        senhaHash,
        cnpj: '11.222.333/0001-81',
        endereco: 'Av. Afonso Pena, 1500 - Belo Horizonte/MG',
        tipo: 'BANCO'
    });

    const empresa = await Agente.create({
        nome: 'Locadora Minas Auto Ltda.',
        email: 'empresa@alugo.com',
        senhaHash,
        cnpj: '11.444.777/0001-61',
        endereco: 'Rua da Bahia, 800 - Belo Horizonte/MG',
        tipo: 'EMPRESA'
    });

    const maria = await Cliente.create({
        nome: 'Maria Souza',
        email: 'maria@alugo.com',
        senhaHash,
        cpf: '529.982.247-25',
        rg: 'MG-12.345.678',
        endereco: 'Rua das Flores, 120 - Belo Horizonte/MG',
        profissao: 'Engenheira',
        rendimentos: [
            { entidadeEmpregadora: 'Construtora Alfa', valor: 9500 },
            { entidadeEmpregadora: 'Consultoria Beta', valor: 2500 }
        ]
    });

    const joao = await Cliente.create({
        nome: 'João Pereira',
        email: 'joao@alugo.com',
        senhaHash,
        cpf: '390.533.447-05',
        rg: 'MG-98.765.432',
        endereco: 'Av. do Contorno, 3000 - Belo Horizonte/MG',
        profissao: 'Professor',
        rendimentos: [{ entidadeEmpregadora: 'Colégio Gama', valor: 4200 }]
    });

    // Proprietários variados: banco, empresa e cliente.
    const [civic, onix, hb20, kwid] = await Automovel.create([
        {
            marca: 'Honda', modelo: 'Civic', ano: 2022, placa: 'ABC1D23',
            matricula: 'RENAVAM-10000000001', proprietario: empresa._id,
            cadastradoPor: empresa._id, valorDiaria: 220
        },
        {
            marca: 'Chevrolet', modelo: 'Onix', ano: 2023, placa: 'DEF2E34',
            matricula: 'RENAVAM-10000000002', proprietario: empresa._id,
            cadastradoPor: empresa._id, valorDiaria: 150
        },
        {
            marca: 'Hyundai', modelo: 'HB20', ano: 2021, placa: 'GHI3F45',
            matricula: 'RENAVAM-10000000003', proprietario: banco._id,
            cadastradoPor: banco._id, valorDiaria: 140
        },
        {
            marca: 'Renault', modelo: 'Kwid', ano: 2020, placa: 'JKL4G56',
            matricula: 'RENAVAM-10000000004', proprietario: joao._id,
            cadastradoPor: joao._id, valorDiaria: 95
        }
    ]);

    // 1) Pedido em análise (aparece na lista de pendentes do agente).
    await pedidoService.criar(maria._id, {
        automovel: String(onix._id), dataInicio: daqui(10), dataFim: daqui(14)
    });

    // 2) Pedido aprovado com contrato de crédito.
    const aprovado = await pedidoService.criar(maria._id, {
        automovel: String(civic._id), dataInicio: daqui(20), dataFim: daqui(27)
    });
    await pedidoService.avaliar(aprovado._id, banco, {
        parecer: 'APROVADO',
        observacao: 'Renda comprovada compatível com o valor do aluguel.'
    });
    await contratoService.criar(aprovado._id, banco, {
        valorFinanciado: 1540, prazoMeses: 6, situacao: 'APROVADO'
    });

    // 3) Pedido em execução.
    const execucao = await pedidoService.criar(joao._id, {
        automovel: String(hb20._id), dataInicio: daqui(1), dataFim: daqui(5)
    });
    await pedidoService.avaliar(execucao._id, empresa, {
        parecer: 'APROVADO', observacao: 'Análise de crédito favorável.'
    });
    await pedidoService.executar(execucao._id, empresa);

    // 4) Pedido reprovado.
    const reprovado = await pedidoService.criar(joao._id, {
        automovel: String(civic._id), dataInicio: daqui(40), dataFim: daqui(60)
    });
    await pedidoService.avaliar(reprovado._id, banco, {
        parecer: 'REPROVADO',
        observacao: 'Renda insuficiente para o período solicitado.'
    });

    // 5) Pedido cancelado pelo cliente.
    const cancelado = await pedidoService.criar(maria._id, {
        automovel: String(kwid._id), dataInicio: daqui(30), dataFim: daqui(32)
    });
    await pedidoService.cancelar(cancelado._id, maria._id);

    return { banco, empresa, maria, joao };
}

async function main() {
    await conectarBanco();

    const existentes = await Usuario.countDocuments();

    if (existentes > 0) {
        if (!process.argv.includes('--limpar')) {
            console.log(
                'O banco já possui dados. Para apagá-los e popular novamente, rode: npm run seed -- --limpar'
            );
            return;
        }

        await limpar();
        console.log('Dados anteriores removidos.');
    }

    await popular();

    console.log('Dados de exemplo criados com sucesso.');
    console.log(`Senha de todos os usuários: ${SENHA_PADRAO}`);
    console.log('  Clientes: maria@alugo.com | joao@alugo.com');
    console.log('  Agente (Banco): banco@alugo.com');
    console.log('  Agente (Empresa): empresa@alugo.com');
}

if (require.main === module) {
    main()
        .catch(erro => {
            console.error('Erro ao popular o banco:', erro.message);
            process.exitCode = 1;
        })
        .finally(() => mongoose.disconnect());
}

module.exports = { popular, limpar, SENHA_PADRAO };
