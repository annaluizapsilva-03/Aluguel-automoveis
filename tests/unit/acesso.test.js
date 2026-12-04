const request = require('supertest');

const criarApp = require('../../src/app');

// Estes testes não precisam de banco: nenhuma rota consultada abre sessão com usuário.
describe('controle de acesso (RN01) e proteções básicas', () => {
    const app = criarApp();

    test.each([
        '/', '/clientes', '/agentes', '/automoveis', '/pedidos',
        '/pedidos/pendentes', '/pedidos/novo', '/contratos'
    ])('%s redireciona visitante para o login', async rota => {
        const res = await request(app).get(rota);
        expect(res.status).toBe(302);
        expect(res.headers.location).toBe('/login');
    });

    test('tela de login e de cadastro são públicas', async () => {
        const login = await request(app).get('/login');
        expect(login.status).toBe(200);
        expect(login.text).toContain('name="_csrf"');

        expect((await request(app).get('/cadastro')).status).toBe(200);
        expect((await request(app).get('/cadastro/cliente')).status).toBe(200);
        expect((await request(app).get('/cadastro/agente')).status).toBe(200);
    });

    test('POST sem token CSRF é recusado', async () => {
        const res = await request(app).post('/login').type('form').send({ email: 'a@b.com', senha: 'x' });
        expect(res.status).toBe(403);
    });

    test('rota inexistente retorna 404 amigável', async () => {
        const res = await request(app).get('/nao-existe');
        expect(res.status).toBe(404);
        expect(res.text).toContain('Página não encontrada');
    });

    test('cabeçalhos de segurança básicos', async () => {
        const res = await request(app).get('/login');
        expect(res.headers['x-content-type-options']).toBe('nosniff');
        expect(res.headers['x-powered-by']).toBeUndefined();
    });
});
