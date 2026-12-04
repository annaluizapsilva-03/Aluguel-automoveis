

const mongoose = require('mongoose');
const request = require('supertest');

const URI = process.env.MONGODB_URI_TEST;
const executar = URI ? describe : describe.skip;

executar('fluxo completo de aluguel (MongoDB real)', () => {
    let app;
    let M;
    const dados = {};

    const extrairCsrf = html => {
        const m = /name="_csrf" value="([a-f0-9]+)"/.exec(html);
        return m && m[1];
    };

    async function csrf(agente, url = '/login') {
        const res = await agente.get(url);
        return extrairCsrf(res.text);
    }

    async function postar(agente, url, corpo, urlToken = '/login') {
        const token = await csrf(agente, urlToken);
        return agente.post(url).type('form').send({ ...corpo, _csrf: token });
    }

    async function entrar(email) {
        const agente = request.agent(app);
        const res = await postar(agente, '/login', { email, senha: 'senha1234' });
        expect(res.status).toBe(302);
        return agente;
    }

    const amanha = (dias = 1) => new Date(Date.now() + dias * 86400000).toISOString().slice(0, 10);

    beforeAll(async () => {
        await mongoose.connect(URI);
        await mongoose.connection.dropDatabase();

        M = require('../../src/models');
        await Promise.all(Object.values(M).map(m => m.init()));

        app = require('../../src/app')();
    });

    afterAll(async () => {
        await mongoose.connection.dropDatabase();
        await mongoose.disconnect();
    });

    test('cadastro de clientes e agentes', async () => {
        const ag = request.agent(app);

        let res = await postar(ag, '/cadastro/cliente', {
            nome: 'Maria Souza', email: 'maria@t.com', cpf: '529.982.247-25', rg: '123',
            endereco: 'Rua A', profissao: 'Engenheira', senha: 'senha1234', confirmacaoSenha: 'senha1234',
            'rendimentos[0][entidadeEmpregadora]': 'Alfa', 'rendimentos[0][valor]': '5000',
            'rendimentos[1][entidadeEmpregadora]': 'Beta', 'rendimentos[1][valor]': '1500'
        }, '/cadastro/cliente');

        expect(res.status).toBe(302);

        dados.maria = await M.Cliente.findOne({ email: 'maria@t.com' }).select('+senhaHash');
        expect(dados.maria.perfil).toBe('CLIENTE');
        expect(dados.maria.rendimentos).toHaveLength(2);
        expect(dados.maria.senhaHash).not.toBe('senha1234');

        
        res = await ag.get('/');
        expect(res.status).toBe(200);
        expect(res.text).toContain('Maria');

       
        res = await postar(request.agent(app), '/cadastro/cliente', {
            nome: 'Outra Pessoa', email: 'outra@t.com', cpf: '52998224725', rg: '1',
            endereco: 'x', profissao: 'y', senha: 'senha1234', confirmacaoSenha: 'senha1234'
        }, '/cadastro/cliente');
        expect(res.status).toBe(400);
        expect(res.text).toContain('CPF');

        
        res = await postar(request.agent(app), '/cadastro/cliente', {
            nome: 'Fulano Teste', email: 'f@t.com', cpf: '390.533.447-05', rg: '1',
            endereco: 'x', profissao: 'y', senha: '123', confirmacaoSenha: '123'
        }, '/cadastro/cliente');
        expect(res.status).toBe(400);
        expect(res.text).toContain('ao menos 8');

        await postar(request.agent(app), '/cadastro/cliente', {
            nome: 'João Pereira', email: 'joao@t.com', cpf: '390.533.447-05', rg: '9',
            endereco: 'Rua B', profissao: 'Professor', senha: 'senha1234', confirmacaoSenha: 'senha1234'
        }, '/cadastro/cliente');
        dados.joao = await M.Cliente.findOne({ email: 'joao@t.com' });
        expect(dados.joao).not.toBeNull();

        res = await postar(request.agent(app), '/cadastro/agente', {
            nome: 'Banco Horizonte', email: 'banco@t.com', cnpj: '11.222.333/0001-81',
            endereco: 'Av. A', tipo: 'BANCO', senha: 'senha1234', confirmacaoSenha: 'senha1234'
        }, '/cadastro/agente');
        expect(res.status).toBe(302);

        res = await postar(request.agent(app), '/cadastro/agente', {
            nome: 'Locadora Minas', email: 'empresa@t.com', cnpj: '11.444.777/0001-61',
            endereco: 'Rua C', tipo: 'EMPRESA', senha: 'senha1234', confirmacaoSenha: 'senha1234'
        }, '/cadastro/agente');
        expect(res.status).toBe(302);

        dados.banco = await M.Agente.findOne({ email: 'banco@t.com' });
        dados.empresa = await M.Agente.findOne({ email: 'empresa@t.com' });
        expect(dados.banco.tipo).toBe('BANCO');
        expect(dados.empresa.tipo).toBe('EMPRESA');

        
        res = await postar(request.agent(app), '/cadastro/agente', {
            nome: 'Falso Agente', email: 'falso@t.com', cnpj: '11.222.333/0001-81',
            endereco: 'Av. A', tipo: 'OUTRO', senha: 'senha1234', confirmacaoSenha: 'senha1234'
        }, '/cadastro/agente');
        expect(res.status).toBe(400);
    });

    test('login: senha errada é recusada e a sessão guarda o usuário', async () => {
        const ag = request.agent(app);
        const res = await postar(ag, '/login', { email: 'maria@t.com', senha: 'errada' });
        expect(res.status).toBe(401);
        expect(res.text).toContain('E-mail ou senha incorretos');

        const ok = await entrar('maria@t.com');
        expect((await ok.get('/pedidos')).status).toBe(200);
    });

    test('automóveis: cadastro com proprietário banco, empresa e cliente (RN08)', async () => {
        const banco = await entrar('banco@t.com');
        const empresa = await entrar('empresa@t.com');
        const joao = await entrar('joao@t.com');

        let res = await postar(banco, '/automoveis', {
            marca: 'Hyundai', modelo: 'HB20', ano: '2021', placa: 'abc-1d23', matricula: 'R-1',
            proprietario: String(dados.banco._id), valorDiaria: '140'
        }, '/automoveis/novo');
        expect(res.status).toBe(302);

        res = await postar(empresa, '/automoveis', {
            marca: 'Honda', modelo: 'Civic', ano: '2022', placa: 'DEF2E34', matricula: 'R-2',
            proprietario: String(dados.empresa._id), valorDiaria: '220'
        }, '/automoveis/novo');
        expect(res.status).toBe(302);

        
        res = await postar(joao, '/automoveis', {
            marca: 'Renault', modelo: 'Kwid', ano: '2020', placa: 'GHI3F45', matricula: 'R-3',
            proprietario: String(dados.maria._id)
        }, '/automoveis/novo');
        expect(res.status).toBe(302);

        
        res = await postar(banco, '/automoveis', {
            marca: 'Fiat', modelo: 'Argo', ano: '2019', placa: 'JKL4G56', matricula: 'R-4',
            proprietario: String(dados.maria._id)
        }, '/automoveis/novo');
        expect(res.status).toBe(302);

        dados.hb20 = await M.Automovel.findOne({ placa: 'ABC1D23' });
        dados.civic = await M.Automovel.findOne({ placa: 'DEF2E34' });
        dados.kwid = await M.Automovel.findOne({ placa: 'GHI3F45' });
        dados.argo = await M.Automovel.findOne({ placa: 'JKL4G56' });

        expect(String(dados.kwid.proprietario)).toBe(String(dados.joao._id));
        expect(String(dados.argo.proprietario)).toBe(String(dados.maria._id));

        
        res = await postar(banco, '/automoveis', {
            marca: 'X', modelo: 'Y', ano: '2020', placa: 'ABC1D23', matricula: 'R-9',
            proprietario: String(dados.banco._id)
        }, '/automoveis/novo');
        expect(res.status).toBe(400);
        expect(res.text).toContain('placa');

        res = await postar(banco, '/automoveis', {
            marca: 'X', modelo: 'Y', ano: '2020', placa: '123', matricula: 'R-9',
            proprietario: String(dados.banco._id)
        }, '/automoveis/novo');
        expect(res.status).toBe(400);

        
        res = await postar(banco, '/automoveis', {
            marca: 'X', modelo: 'Y', ano: '2020', placa: 'MNO5H67', matricula: 'R-9',
            proprietario: String(new mongoose.Types.ObjectId())
        }, '/automoveis/novo');
        expect(res.status).toBe(400);

        
        res = await postar(joao, `/automoveis/${dados.hb20._id}/excluir`, {}, '/automoveis');
        expect(res.status).toBe(403);

        const lista = await banco.get('/automoveis');
        expect(lista.status).toBe(200);
        expect(lista.text).toContain('HB20');
    });

    test('pedidos: criação, regras de período e isolamento entre clientes (RN02)', async () => {
        const maria = await entrar('maria@t.com');
        const joao = await entrar('joao@t.com');

        
        let res = await postar(maria, '/pedidos', {
            automovel: String(dados.argo._id), dataInicio: amanha(5), dataFim: amanha(6)
        }, '/pedidos/novo');
        expect(res.status).toBe(400);
        expect(res.text).toContain('propriedade');

        
        res = await postar(maria, '/pedidos', {
            automovel: String(dados.hb20._id), dataInicio: amanha(10), dataFim: amanha(5)
        }, '/pedidos/novo');
        expect(res.status).toBe(400);

        res = await postar(maria, '/pedidos', {
            automovel: String(dados.hb20._id), dataInicio: '2001-01-01', dataFim: '2001-01-05'
        }, '/pedidos/novo');
        expect(res.status).toBe(400);

        
        res = await postar(maria, '/pedidos', {
            automovel: String(dados.hb20._id), dataInicio: amanha(10), dataFim: amanha(14)
        }, '/pedidos/novo');
        expect(res.status).toBe(302);

        dados.pedido1 = await M.PedidoAluguel.findOne({ cliente: dados.maria._id });
        expect(dados.pedido1.status).toBe('EM_ANALISE');
        expect(dados.pedido1.dataCriacao).toBeInstanceOf(Date);
        expect(dados.pedido1.historico).toHaveLength(1);

        
        res = await maria.get(`/pedidos/${dados.pedido1._id}`);
        expect(res.status).toBe(200);
        expect(res.text).toContain('Em análise');

        expect((await joao.get(`/pedidos/${dados.pedido1._id}`)).status).toBe(403);
        expect((await joao.get(`/pedidos/${dados.pedido1._id}/editar`)).status).toBe(403);
        expect((await postar(joao, `/pedidos/${dados.pedido1._id}/cancelar`, {}, '/pedidos')).status).toBe(403);

        const listaJoao = await joao.get('/pedidos');
        expect(listaJoao.text).not.toContain('HB20');

        
        res = await postar(maria, `/pedidos/${dados.pedido1._id}/editar`, {
            automovel: String(dados.hb20._id), dataInicio: amanha(11), dataFim: amanha(15)
        }, `/pedidos/${dados.pedido1._id}/editar`);
        expect(res.status).toBe(302);

        const atualizado = await M.PedidoAluguel.findById(dados.pedido1._id);
        expect(atualizado.dataInicio.toISOString().slice(0, 10)).toBe(amanha(11));
    });

  
});
