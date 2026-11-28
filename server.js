const express = require('express');
const cors = require('cors');
const path = require('path');
const fs = require('fs');

const app = express();
const PORT = 3000;
const DB_FILE = path.join(__dirname, 'db.json');

// Middlewares
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// Ler o banco de dados
function lerBancoDados() {
    if (!fs.existsSync(DB_FILE)) {
        salvarBancoDados({ alunos: [] });
    }

    const conteudo = fs.readFileSync(DB_FILE, 'utf-8');
    const dados = JSON.parse(conteudo);

    if (!Array.isArray(dados.alunos)) {
        throw new Error('O arquivo db.json deve conter uma lista "alunos".');
    }

    return dados;
}

// Salvar o banco de dados
function salvarBancoDados(dados) {
    fs.writeFileSync(DB_FILE, JSON.stringify(dados, null, 2));
}

// Validar e organizar os campos
function validarAluno(body) {
    const campos = ['nome', 'email', 'curso', 'telefone', 'cep', 'unidade'];
    const aluno = {};

    for (const campo of campos) {
        const valor = body?.[campo];

        if (valor !== undefined && typeof valor !== 'string') {
            return { erro: `O campo ${campo} deve ser um texto.` };
        }

        aluno[campo] = (valor ?? '').trim();
    }

    if (!aluno.nome || !aluno.email || !aluno.curso || !aluno.cep || !aluno.telefone || !aluno.unidade) {
        return { erro: 'Preencha nome, e-mail, curso, telefone, CEP e unidade.' };
    }

    return { aluno };
}

// Validar ID das rotas
app.param('id', (req, res, next, valor) => {
    const id = Number(valor);

    if (!Number.isSafeInteger(id) || id <= 0) {
        return res.status(400).json({
            erro: 'ID inválido!'
        });
    }

    req.alunoID = id;
    next();
});

// CREATE: cadastrar aluno
app.post('/api/alunos', (req, res, next) => {
    try {
        const resultado = validarAluno(req.body);

        if (resultado.erro) {
            return res.status(400).json({ erro: resultado.erro });
        }

        const db = lerBancoDados();

        const maiorID = db.alunos.reduce((maior, aluno) => {
            const id = Number(aluno.id);
            return Number.isSafeInteger(id) ? Math.max(maior, id) : maior;
        }, 0);

        const novoAluno = {
            id: maiorID + 1,
            ...resultado.aluno
        };

        db.alunos.push(novoAluno);
        salvarBancoDados(db);

        return res.status(201).json(novoAluno);
    } catch (erro) {
        next(erro);
    }
});

// READ: listar alunos
app.get('/api/alunos', (req, res, next) => {
    try {
        const db = lerBancoDados();
        return res.json(db.alunos);
    } catch (erro) {
        next(erro);
    }
});

// READ: buscar aluno por ID
app.get('/api/alunos/:id', (req, res, next) => {
    try {
        const db = lerBancoDados();

        const aluno = db.alunos.find(a => a.id === req.alunoID);

        if (!aluno) {
            return res.status(404).json({
                erro: 'Aluno não encontrado!'
            });
        }

        return res.json(aluno);
    } catch (erro) {
        next(erro);
    }
});

// UPDATE: atualizar aluno
app.put('/api/alunos/:id', (req, res, next) => {
    try {
        const resultado = validarAluno(req.body);

        if (resultado.erro) {
            return res.status(400).json({ erro: resultado.erro });
        }

        const db = lerBancoDados();

        const index = db.alunos.findIndex(a => a.id === req.alunoID);

        if (index === -1) {
            return res.status(404).json({
                erro: 'Aluno não encontrado!'
            });
        }

        db.alunos[index] = {
            id: req.alunoID,
            ...resultado.aluno
        };

        salvarBancoDados(db);

        return res.json(db.alunos[index]);
    } catch (erro) {
        next(erro);
    }
});

// DELETE: excluir aluno
app.delete('/api/alunos/:id', (req, res, next) => {
    try {
        const db = lerBancoDados();

        const index = db.alunos.findIndex(a => a.id === req.alunoID);

        if (index === -1) {
            return res.status(404).json({
                erro: 'Aluno não encontrado!'
            });
        }

        db.alunos.splice(index, 1);
        salvarBancoDados(db);

        return res.status(204).send();
    } catch (erro) {
        next(erro);
    }
});

// Tratar erros
app.use((erro, req, res, next) => {
    console.error('Erro no servidor:', erro);

    if (erro.type === 'entity.parse.failed') {
        return res.status(400).json({
            erro: 'JSON inválido na requisição.'
        });
    }

    return res.status(500).json({
        erro: 'Erro interno ao acessar ou salvar os dados.'
    });
});

// Iniciar servidor
app.listen(PORT, () => {
    console.log(`Servidor rodando em http://localhost:${PORT}`);
    console.log('Banco de dados: db.json');
});