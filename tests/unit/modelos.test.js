const mongoose = require('mongoose');

const {
    Cliente,
    Agente,
    Automovel,
    PedidoAluguel,
    AvaliacaoFinanceira
} = require('../../src/models');
const { prepararRendimentos } = require('../../src/services/clienteService');

const id = () => new mongoose.Types.ObjectId();

const clienteBase = () => ({
    nome: 'Maria Souza',
    email: 'maria@teste.com',
    senhaHash: 'hash',
    cpf: '529.982.247-25',
    rg: '123',
    endereco: 'Rua A',
    profissao: 'Engenheira'
});

describe('regras de negócio nos models (sem banco)', () => {
    test('cliente válido recebe o perfil CLIENTE e CPF normalizado', () => {
        const c = new Cliente(clienteBase());
        expect(c.validateSync()).toBeUndefined();
        expect(c.perfil).toBe('CLIENTE');
        expect(c.cpf).toBe('52998224725');
    });

    test('RN06: no máximo três vínculos de rendimento', () => {
        const vinculos = n => Array.from({ length: n }, (_, i) => ({
            entidadeEmpregadora: `Empresa ${i}`, valor: 1000
        }));

        expect(new Cliente({ ...clienteBase(), rendimentos: vinculos(3) }).validateSync()).toBeUndefined();

        const erro = new Cliente({ ...clienteBase(), rendimentos: vinculos(4) }).validateSync();
        expect(erro.errors.rendimentos.message).toMatch(/no máximo 3/);
    });

    test('RN06 também no tratamento do formulário', () => {
        const linhas = [0, 1, 2, 3].map(i => ({ entidadeEmpregadora: `E${i}`, valor: '100' }));
        expect(() => prepararRendimentos(linhas)).toThrow(/no máximo 3/);
        expect(prepararRendimentos([{ entidadeEmpregadora: '', valor: '' }])).toEqual([]);
        expect(() => prepararRendimentos([{ entidadeEmpregadora: 'A', valor: '' }])).toThrow();
    });

    test('CPF inválido é rejeitado', () => {
        const erro = new Cliente({ ...clienteBase(), cpf: '111.111.111-11' }).validateSync();
        expect(erro.errors.cpf).toBeDefined();
    });

    test('agente exige tipo Empresa ou Banco', () => {
        const base = {
            nome: 'Banco X', email: 'b@x.com', senhaHash: 'h',
            cnpj: '11.222.333/0001-81', endereco: 'Rua B'
        };

        expect(new Agente({ ...base, tipo: 'BANCO' }).validateSync()).toBeUndefined();
        expect(new Agente({ ...base, tipo: 'BANCO' }).ehBanco()).toBe(true);
        expect(new Agente({ ...base, tipo: 'EMPRESA' }).ehBanco()).toBe(false);
        expect(new Agente({ ...base, tipo: 'OUTRO' }).validateSync().errors.tipo).toBeDefined();
        expect(new Agente(base).validateSync().errors.tipo).toBeDefined();
    });

    test('RN08: automóvel exige proprietário identificado', () => {
        const base = {
            marca: 'Honda', modelo: 'Civic', ano: 2022, placa: 'ABC1D23',
            matricula: 'R1', cadastradoPor: id()
        };

        const semDono = new Automovel(base).validateSync();
        expect(semDono.errors.proprietario).toBeDefined();
        expect(new Automovel({ ...base, proprietario: id() }).validateSync()).toBeUndefined();
    });

    test('pedido: término não pode ser anterior ao início', () => {
        const pedido = new PedidoAluguel({
            cliente: id(), automovel: id(),
            dataInicio: new Date('2030-05-10'), dataFim: new Date('2030-05-01')
        });

        expect(pedido.validateSync().errors.dataFim).toBeDefined();
        expect(pedido.status).toBe('EM_ANALISE');
    });

    test('RN05: avaliação exige agente, parecer e justificativa', () => {
        const erro = new AvaliacaoFinanceira({ pedido: id() }).validateSync();
        expect(erro.errors.agente).toBeDefined();
        expect(erro.errors.parecer).toBeDefined();
        expect(erro.errors.observacao).toBeDefined();

        const ok = new AvaliacaoFinanceira({
            pedido: id(), agente: id(), parecer: 'APROVADO', observacao: 'Renda compatível'
        });
        expect(ok.validateSync()).toBeUndefined();
        expect(ok.dataAnalise).toBeInstanceOf(Date);
    });

    test('senha é guardada com hash e conferida', async () => {
        const hash = await Cliente.gerarHash('senha1234');
        expect(hash).not.toBe('senha1234');

        const c = new Cliente({ ...clienteBase(), senhaHash: hash });
        expect(await c.autenticar('senha1234')).toBe(true);
        expect(await c.autenticar('outra')).toBe(false);
    });
});
