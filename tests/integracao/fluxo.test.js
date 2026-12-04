// Teste de integração do fluxo completo (cliente -> pedido -> avaliação -> contrato).
// Só roda quando MONGODB_URI_TEST estiver definido, pois usa (e APAGA) esse banco.
//
//   MONGODB_URI_TEST=mongodb://127.0.0.1:27017/alugo_teste npm test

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

        // Já logada após o cadastro.
        res = await ag.get('/');
        expect(res.status).toBe(200);
        expect(res.text).toContain('Maria');

        // CPF duplicado
        res = await postar(request.agent(app), '/cadastro/cliente', {
            nome: 'Outra Pessoa', email: 'outra@t.com', cpf: '52998224725', rg: '1',
            endereco: 'x', profissao: 'y', senha: 'senha1234', confirmacaoSenha: 'senha1234'
        }, '/cadastro/cliente');
        expect(res.status).toBe(400);
        expect(res.text).toContain('CPF');

        // Senha curta e confirmação divergente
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

        // Tipo inválido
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

        // Cliente só pode ser proprietário de si mesmo (ignora o valor enviado).
        res = await postar(joao, '/automoveis', {
            marca: 'Renault', modelo: 'Kwid', ano: '2020', placa: 'GHI3F45', matricula: 'R-3',
            proprietario: String(dados.maria._id)
        }, '/automoveis/novo');
        expect(res.status).toBe(302);

        // Agente registrando carro de um cliente.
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

        // Placa duplicada e placa inválida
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

        // Proprietário inexistente
        res = await postar(banco, '/automoveis', {
            marca: 'X', modelo: 'Y', ano: '2020', placa: 'MNO5H67', matricula: 'R-9',
            proprietario: String(new mongoose.Types.ObjectId())
        }, '/automoveis/novo');
        expect(res.status).toBe(400);

        // Quem não é dono não edita nem exclui
        res = await postar(joao, `/automoveis/${dados.hb20._id}/excluir`, {}, '/automoveis');
        expect(res.status).toBe(403);

        const lista = await banco.get('/automoveis');
        expect(lista.status).toBe(200);
        expect(lista.text).toContain('HB20');
    });

    test('pedidos: criação, regras de período e isolamento entre clientes (RN02)', async () => {
        const maria = await entrar('maria@t.com');
        const joao = await entrar('joao@t.com');

        // Cliente não pode alugar o próprio carro
        let res = await postar(maria, '/pedidos', {
            automovel: String(dados.argo._id), dataInicio: amanha(5), dataFim: amanha(6)
        }, '/pedidos/novo');
        expect(res.status).toBe(400);
        expect(res.text).toContain('propriedade');

        // Período inválido (fim antes do início) e no passado
        res = await postar(maria, '/pedidos', {
            automovel: String(dados.hb20._id), dataInicio: amanha(10), dataFim: amanha(5)
        }, '/pedidos/novo');
        expect(res.status).toBe(400);

        res = await postar(maria, '/pedidos', {
            automovel: String(dados.hb20._id), dataInicio: '2001-01-01', dataFim: '2001-01-05'
        }, '/pedidos/novo');
        expect(res.status).toBe(400);

        // Pedido válido
        res = await postar(maria, '/pedidos', {
            automovel: String(dados.hb20._id), dataInicio: amanha(10), dataFim: amanha(14)
        }, '/pedidos/novo');
        expect(res.status).toBe(302);

        dados.pedido1 = await M.PedidoAluguel.findOne({ cliente: dados.maria._id });
        expect(dados.pedido1.status).toBe('EM_ANALISE');
        expect(dados.pedido1.dataCriacao).toBeInstanceOf(Date);
        expect(dados.pedido1.historico).toHaveLength(1);

        // Maria vê o status; João não acessa o pedido de Maria.
        res = await maria.get(`/pedidos/${dados.pedido1._id}`);
        expect(res.status).toBe(200);
        expect(res.text).toContain('Em análise');

        expect((await joao.get(`/pedidos/${dados.pedido1._id}`)).status).toBe(403);
        expect((await joao.get(`/pedidos/${dados.pedido1._id}/editar`)).status).toBe(403);
        expect((await postar(joao, `/pedidos/${dados.pedido1._id}/cancelar`, {}, '/pedidos')).status).toBe(403);

        const listaJoao = await joao.get('/pedidos');
        expect(listaJoao.text).not.toContain('HB20');

        // Edição (HU09) enquanto em análise
        res = await postar(maria, `/pedidos/${dados.pedido1._id}/editar`, {
            automovel: String(dados.hb20._id), dataInicio: amanha(11), dataFim: amanha(15)
        }, `/pedidos/${dados.pedido1._id}/editar`);
        expect(res.status).toBe(302);

        const atualizado = await M.PedidoAluguel.findById(dados.pedido1._id);
        expect(atualizado.dataInicio.toISOString().slice(0, 10)).toBe(amanha(11));
    });

    test('avaliação financeira: somente agentes (RN04) e registra o agente (RN05)', async () => {
        const maria = await entrar('maria@t.com');
        const banco = await entrar('banco@t.com');
        const id = dados.pedido1._id;

        // Cliente não acessa área do agente nem avalia
        expect((await maria.get('/pedidos/pendentes')).status).toBe(403);
        expect((await postar(maria, `/pedidos/${id}/avaliar`, { parecer: 'APROVADO', observacao: 'ok ok' }, '/pedidos')).status).toBe(403);
        expect((await maria.get('/clientes')).status).toBe(403);
        expect((await maria.get('/agentes')).status).toBe(403);

        // Agente vê pendentes
        let res = await banco.get('/pedidos/pendentes');
        expect(res.status).toBe(200);
        expect(res.text).toContain('Maria Souza');

        // Detalhe mostra a análise financeira com rendimentos
        res = await banco.get(`/pedidos/${id}`);
        expect(res.text).toContain('Alfa');
        expect(res.text).toContain('Registrar avaliação financeira');

        // Sem justificativa não registra
        res = await postar(banco, `/pedidos/${id}/avaliar`, { parecer: 'APROVADO', observacao: '' }, '/pedidos');
        expect(res.status).toBe(302);
        expect((await M.PedidoAluguel.findById(id)).status).toBe('EM_ANALISE');
        expect(await M.AvaliacaoFinanceira.countDocuments()).toBe(0);

        // Aprova
        res = await postar(banco, `/pedidos/${id}/avaliar`, { parecer: 'APROVADO', observacao: 'Renda compatível.' }, '/pedidos');
        expect(res.status).toBe(302);

        const pedido = await M.PedidoAluguel.findById(id);
        expect(pedido.status).toBe('APROVADO');
        expect(String(pedido.agente)).toBe(String(dados.banco._id));

        const avaliacao = await M.AvaliacaoFinanceira.findOne({ pedido: id });
        expect(avaliacao.parecer).toBe('APROVADO');
        expect(String(avaliacao.agente)).toBe(String(dados.banco._id));
        expect(avaliacao.dataAnalise).toBeInstanceOf(Date);

        // Cliente vê a justificativa (HU08)
        res = await maria.get(`/pedidos/${id}`);
        expect(res.text).toContain('Renda compatível.');
        expect(res.text).toContain('Aprovado');

        // Segunda avaliação é recusada
        await postar(banco, `/pedidos/${id}/avaliar`, { parecer: 'REPROVADO', observacao: 'Mudei de ideia' }, '/pedidos');
        expect((await M.PedidoAluguel.findById(id)).status).toBe('APROVADO');
        expect(await M.AvaliacaoFinanceira.countDocuments({ pedido: id })).toBe(1);

        // Pedido aprovado não pode mais ser editado pelo cliente
        res = await postar(maria, `/pedidos/${id}/editar`, {
            automovel: String(dados.hb20._id), dataInicio: amanha(20), dataFim: amanha(22)
        }, '/pedidos');
        expect(res.status).toBe(400);
    });

    test('disponibilidade: não aceita pedido sobreposto a um aprovado', async () => {
        const joao = await entrar('joao@t.com');

        const res = await postar(joao, '/pedidos', {
            automovel: String(dados.hb20._id), dataInicio: amanha(12), dataFim: amanha(13)
        }, '/pedidos/novo');

        expect(res.status).toBe(400);
        expect(res.text).toContain('já está reservado');

        // Período livre é aceito
        const ok = await postar(joao, '/pedidos', {
            automovel: String(dados.hb20._id), dataInicio: amanha(30), dataFim: amanha(31)
        }, '/pedidos/novo');
        expect(ok.status).toBe(302);
    });

    test('contrato de crédito: somente banco (RN07)', async () => {
        const maria = await entrar('maria@t.com');
        const empresa = await entrar('empresa@t.com');
        const banco = await entrar('banco@t.com');
        const id = dados.pedido1._id;

        expect((await maria.get(`/pedidos/${id}/contrato/novo`)).status).toBe(403);
        expect((await empresa.get(`/pedidos/${id}/contrato/novo`)).status).toBe(403);
        expect((await postar(empresa, `/pedidos/${id}/contrato`, { valorFinanciado: '1000', prazoMeses: '6' }, '/pedidos')).status).toBe(403);
        expect(await M.ContratoCredito.countDocuments()).toBe(0);

        // Banco registra
        expect((await banco.get(`/pedidos/${id}/contrato/novo`)).status).toBe(200);

        let res = await postar(banco, `/pedidos/${id}/contrato`, { valorFinanciado: '0', prazoMeses: '6' }, '/pedidos');
        expect(res.status).toBe(400);

        res = await postar(banco, `/pedidos/${id}/contrato`, { valorFinanciado: '1500,50', prazoMeses: '12' }, '/pedidos');
        expect(res.status).toBe(302);

        const contrato = await M.ContratoCredito.findOne({ pedido: id });
        dados.contrato = contrato;
        expect(contrato.valorFinanciado).toBe(1500.5);
        expect(contrato.situacao).toBe('SOLICITADO');
        expect(String(contrato.banco)).toBe(String(dados.banco._id));

        // Segundo contrato para o mesmo pedido
        res = await postar(banco, `/pedidos/${id}/contrato`, { valorFinanciado: '10', prazoMeses: '2' }, '/pedidos');
        expect(res.status).toBe(400);

        // Regra no próprio model: banco precisa ser agente do tipo BANCO
        await expect(M.ContratoCredito.create({
            pedido: new mongoose.Types.ObjectId(), banco: dados.empresa._id,
            valorFinanciado: 100, prazoMeses: 3
        })).rejects.toThrow(/tipo Banco/);

        await expect(M.ContratoCredito.create({
            pedido: new mongoose.Types.ObjectId(), banco: dados.maria._id,
            valorFinanciado: 100, prazoMeses: 3
        })).rejects.toThrow(/tipo Banco/);

        // Cliente consulta o contrato do próprio pedido; outro cliente não.
        expect((await maria.get(`/contratos/${contrato._id}`)).status).toBe(200);
        expect((await maria.get('/contratos')).text).toContain('1.500,50');
        expect((await (await entrar('joao@t.com')).get(`/contratos/${contrato._id}`)).status).toBe(403);

        // Atualização da situação
        res = await postar(banco, `/contratos/${contrato._id}/editar`, {
            valorFinanciado: '1500.50', prazoMeses: '12', situacao: 'ATIVO'
        }, '/pedidos');
        expect(res.status).toBe(302);
        expect((await M.ContratoCredito.findById(contrato._id)).situacao).toBe('ATIVO');
    });

    test('cancelamento (RN03): pedido cancelado não é aprovado nem executado', async () => {
        const maria = await entrar('maria@t.com');
        const banco = await entrar('banco@t.com');

        // Novo pedido, cancelado ainda em análise
        await postar(maria, '/pedidos', {
            automovel: String(dados.civic._id), dataInicio: amanha(40), dataFim: amanha(42)
        }, '/pedidos/novo');
        const p2 = await M.PedidoAluguel.findOne({ automovel: dados.civic._id });

        let res = await postar(maria, `/pedidos/${p2._id}/cancelar`, {}, '/pedidos');
        expect(res.status).toBe(302);
        expect((await M.PedidoAluguel.findById(p2._id)).status).toBe('CANCELADO');

        // Agente não consegue aprovar nem executar
        await postar(banco, `/pedidos/${p2._id}/avaliar`, { parecer: 'APROVADO', observacao: 'tentativa' }, '/pedidos');
        await postar(banco, `/pedidos/${p2._id}/executar`, {}, '/pedidos');
        const depois = await M.PedidoAluguel.findById(p2._id);
        expect(depois.status).toBe('CANCELADO');
        expect(await M.AvaliacaoFinanceira.countDocuments({ pedido: p2._id })).toBe(0);

        // Cancelar de novo não é permitido
        await postar(maria, `/pedidos/${p2._id}/cancelar`, {}, '/pedidos');
        expect((await M.PedidoAluguel.findById(p2._id)).historico.filter(h => h.status === 'CANCELADO')).toHaveLength(1);
    });

    test('execução do contrato (HU13) e cancelamento do crédito junto com o pedido', async () => {
        const maria = await entrar('maria@t.com');
        const empresa = await entrar('empresa@t.com');
        const id = dados.pedido1._id;

        // Cliente não executa
        expect((await postar(maria, `/pedidos/${id}/executar`, {}, '/pedidos')).status).toBe(403);

        // Pedido em análise não pode ser executado (o de João)
        const emAnalise = await M.PedidoAluguel.findOne({ cliente: dados.joao._id });
        await postar(empresa, `/pedidos/${emAnalise._id}/executar`, {}, '/pedidos');
        expect((await M.PedidoAluguel.findById(emAnalise._id)).status).toBe('EM_ANALISE');

        // Pedido aprovado passa para execução
        await postar(empresa, `/pedidos/${id}/executar`, {}, '/pedidos');
        const exec = await M.PedidoAluguel.findById(id);
        expect(exec.status).toBe('CONTRATO_EM_EXECUCAO');
        expect(exec.historico.map(h => h.status)).toEqual(['EM_ANALISE', 'APROVADO', 'CONTRATO_EM_EXECUCAO']);

        // Em execução não pode ser cancelado
        await postar(maria, `/pedidos/${id}/cancelar`, {}, '/pedidos');
        expect((await M.PedidoAluguel.findById(id)).status).toBe('CONTRATO_EM_EXECUCAO');

        // Pedido aprovado e cancelado: crédito vira CANCELADO
        const joao = await entrar('joao@t.com');
        const banco = await entrar('banco@t.com');
        await postar(banco, `/pedidos/${emAnalise._id}/avaliar`, { parecer: 'APROVADO', observacao: 'Aprovado para teste.' }, '/pedidos');
        await postar(banco, `/pedidos/${emAnalise._id}/contrato`, { valorFinanciado: '500', prazoMeses: '3' }, '/pedidos');
        await postar(joao, `/pedidos/${emAnalise._id}/cancelar`, {}, '/pedidos');

        expect((await M.PedidoAluguel.findById(emAnalise._id)).status).toBe('CANCELADO');
        expect((await M.ContratoCredito.findOne({ pedido: emAnalise._id })).situacao).toBe('CANCELADO');
    });

    test('reprovação atualiza o status do pedido', async () => {
        const banco = await entrar('banco@t.com');
        const maria = await entrar('maria@t.com');

        await postar(maria, '/pedidos', {
            automovel: String(dados.kwid._id), dataInicio: amanha(50), dataFim: amanha(51)
        }, '/pedidos/novo');
        const p = await M.PedidoAluguel.findOne({ automovel: dados.kwid._id });

        await postar(banco, `/pedidos/${p._id}/avaliar`, { parecer: 'REPROVADO', observacao: 'Renda insuficiente.' }, '/pedidos');
        expect((await M.PedidoAluguel.findById(p._id)).status).toBe('REPROVADO');

        const res = await maria.get(`/pedidos/${p._id}`);
        expect(res.text).toContain('Reprovado');
        expect(res.text).toContain('Renda insuficiente.');

        // Pedido reprovado não gera contrato nem execução
        const contratoRes = await postar(banco, `/pedidos/${p._id}/contrato`, { valorFinanciado: '10', prazoMeses: '2' }, '/pedidos');
        expect(contratoRes.status).toBe(400);
        expect(contratoRes.text).toContain('aprovados ou em execução');
        expect(await M.ContratoCredito.countDocuments({ pedido: p._id })).toBe(0);

        await postar(banco, `/pedidos/${p._id}/executar`, {}, '/pedidos');
        expect((await M.PedidoAluguel.findById(p._id)).status).toBe('REPROVADO');
    });

    test('edição de dados: cliente só altera os próprios dados; agente não altera tipo', async () => {
        const maria = await entrar('maria@t.com');
        const joao = await entrar('joao@t.com');
        const banco = await entrar('banco@t.com');

        // Outro cliente não edita Maria
        expect((await joao.get(`/clientes/${dados.maria._id}/editar`)).status).toBe(403);
        expect((await joao.get(`/clientes/${dados.maria._id}`)).status).toBe(403);

        // Agente consulta clientes (somente leitura)
        expect((await banco.get(`/clientes/${dados.maria._id}`)).status).toBe(200);
        expect((await banco.get(`/clientes/${dados.maria._id}/editar`)).status).toBe(403);

        // Maria altera dados e vínculos
        const res = await postar(maria, `/clientes/${dados.maria._id}/editar`, {
            nome: 'Maria Souza Lima', email: 'maria@t.com', cpf: '529.982.247-25', rg: '123',
            endereco: 'Rua Nova, 10', profissao: 'Arquiteta', senha: '', confirmacaoSenha: '',
            'rendimentos[0][entidadeEmpregadora]': 'Gama', 'rendimentos[0][valor]': '7000'
        }, `/clientes/${dados.maria._id}/editar`);
        expect(res.status).toBe(302);

        const m = await M.Cliente.findById(dados.maria._id).select('+senhaHash');
        expect(m.nome).toBe('Maria Souza Lima');
        expect(m.rendimentos).toHaveLength(1);
        expect(await m.autenticar('senha1234')).toBe(true);

        // Agente atualiza instituição, mas o tipo permanece
        await postar(banco, `/agentes/${dados.banco._id}/editar`, {
            nome: 'Banco Horizonte S.A.', email: 'banco@t.com', cnpj: '11.222.333/0001-81',
            endereco: 'Av. Nova, 99', tipo: 'EMPRESA', senha: '', confirmacaoSenha: ''
        }, `/agentes/${dados.banco._id}/editar`);

        const b = await M.Agente.findById(dados.banco._id);
        expect(b.endereco).toBe('Av. Nova, 99');
        expect(b.tipo).toBe('BANCO');

        // Agente não altera outro agente
        expect((await banco.get(`/agentes/${dados.empresa._id}/editar`)).status).toBe(403);
    });

    test('exclusões protegem registros históricos', async () => {
        const maria = await entrar('maria@t.com');
        const banco = await entrar('banco@t.com');
        const joaoAg = await entrar('joao@t.com');

        // Cliente com pedidos não é excluído
        await postar(maria, `/clientes/${dados.maria._id}/excluir`, {}, '/pedidos');
        expect(await M.Cliente.findById(dados.maria._id)).not.toBeNull();

        // Agente com avaliações não é excluído
        await postar(banco, `/agentes/${dados.banco._id}/excluir`, {}, '/pedidos');
        expect(await M.Agente.findById(dados.banco._id)).not.toBeNull();

        // Automóvel com pedidos não é excluído
        await postar(banco, `/automoveis/${dados.hb20._id}/excluir`, {}, '/automoveis');
        expect(await M.Automovel.findById(dados.hb20._id)).not.toBeNull();

        // Automóvel sem pedidos (Argo, da Maria, cadastrado pelo banco) pode ser excluído
        const res = await postar(banco, `/automoveis/${dados.argo._id}/excluir`, {}, '/automoveis');
        expect(res.status).toBe(302);
        expect(await M.Automovel.findById(dados.argo._id)).toBeNull();

        // Contrato pode ser excluído apenas pelo banco responsável
        expect((await postar(await entrar('empresa@t.com'), `/contratos/${dados.contrato._id}/excluir`, {}, '/pedidos')).status).toBe(403);
        await postar(banco, `/contratos/${dados.contrato._id}/excluir`, {}, '/pedidos');
        expect(await M.ContratoCredito.findById(dados.contrato._id)).toBeNull();

        // Cliente novo, sem vínculos, pode excluir a própria conta
        const novo = request.agent(app);
        await postar(novo, '/cadastro/cliente', {
            nome: 'Carlos Novo', email: 'carlos@t.com', cpf: '111.444.777-35', rg: '5',
            endereco: 'Rua D', profissao: 'Médico', senha: 'senha1234', confirmacaoSenha: 'senha1234'
        }, '/cadastro/cliente');
        const carlos = await M.Cliente.findOne({ email: 'carlos@t.com' });
        expect(carlos).not.toBeNull();

        await postar(novo, `/clientes/${carlos._id}/excluir`, {}, `/clientes/${carlos._id}`);
        expect(await M.Cliente.findById(carlos._id)).toBeNull();
        expect(joaoAg).toBeDefined();
    });

    test('logout encerra a sessão', async () => {
        const maria = await entrar('maria@t.com');
        await postar(maria, '/logout', {}, '/');
        const res = await maria.get('/pedidos');
        expect(res.status).toBe(302);
        expect(res.headers.location).toBe('/login');
    });
});
