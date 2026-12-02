require('dotenv').config();

const express = require('express');
const path = require('path');

const conectarBanco = require('./config/database');
const clienteRoutes = require('./routes/clienteRoutes');
const produtoRoutes = require('./routes/produtoRoutes');

const app = express();

app.set('view engine', 'ejs');

app.set('views', path.join(__dirname, 'views'));

app.use(express.urlencoded({ extended: true }));

app.use(express.json());

app.use(express.static(path.join(__dirname, 'public')));

app.get('/', (req, res) => {
    res.redirect('/clientes');
});

app.use('/clientes', clienteRoutes);

app.use('/produtos', produtoRoutes);

app.use((req, res) => {
    res.status(404).send('Página não encontrada.');
});

const porta = process.env.PORT || 3000;

conectarBanco()
    .then(() => {
        app.listen(porta, () => {
            console.log(`Servidor iniciado em http://localhost:${porta}`);
        });
    })
    .catch(erro => {
        console.error('Erro ao conectar ao banco:', erro.message);
        process.exit(1);
    });