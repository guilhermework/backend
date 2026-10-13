const API_URL = 'http://localhost:3000/api/alunos';

const form = document.getElementById('aluno-form');
const tbody = document.getElementById('alunos-tbody');
const btnCancel = document.getElementById('btn-cancel');
const btnSave = document.getElementById('btn-save');

const inputID = document.getElementById('aluno-id');
const inputNome = document.getElementById('nome');
const inputEmail = document.getElementById('email');
const inputCurso = document.getElementById('curso');
const inputCep = document.getElementById('cep');
const inputUnidade = document.getElementById('unidade');
const inputTelefone = document.getElementById('telefone');

let editandoID = null;

// Verificar erros retornados pelo servidor
async function requisitar(url, opcoes = {}) {
    const resposta = await fetch(url, opcoes);

    if (!resposta.ok) {
        throw new Error(`Erro do servidor: ${resposta.status}`);
    }

    return resposta;
}

// 1. Buscar e mostrar alunos
async function carregarAlunos() {
    try {
        const resposta = await requisitar(API_URL);
        const alunos = await resposta.json();

        tbody.replaceChildren();

        if (alunos.length === 0) {
            const tr = document.createElement('tr');
            const td = document.createElement('td');

            td.colSpan = 8;
            td.style.textAlign = 'center';
            td.textContent = 'Nenhum aluno cadastrado.';

            tr.appendChild(td);
            tbody.appendChild(tr);
            return;
        }

        alunos.forEach((aluno) => {
            const tr = document.createElement('tr');

            const valores = [
                `#${aluno.id}`,
                aluno.nome,
                aluno.email,
                aluno.curso,
                aluno.cep,
                aluno.telefone,
                aluno.unidade
            ];

            valores.forEach((valor) => {
                const td = document.createElement('td');
                td.textContent = valor ?? '';
                tr.appendChild(td);
            });

            const acoes = document.createElement('td');
            acoes.className = 'actions';

            const btnEditar = document.createElement('button');
            btnEditar.type = 'button';
            btnEditar.className = 'btn-icon btn-edit';
            btnEditar.textContent = 'Editar';

            btnEditar.addEventListener('click', () => {
                iniciarEdicao(
                    aluno.id,
                    aluno.nome,
                    aluno.email,
                    aluno.curso,
                    aluno.telefone,
                    aluno.cep,
                    aluno.unidade
                );
            });

            const btnExcluir = document.createElement('button');
            btnExcluir.type = 'button';
            btnExcluir.className = 'btn-icon btn-delete';
            btnExcluir.textContent = 'Excluir';

            btnExcluir.addEventListener('click', () => {
                deletarAluno(aluno.id);
            });

            acoes.append(btnEditar, btnExcluir);
            tr.appendChild(acoes);
            tbody.appendChild(tr);
        });
    } catch (erro) {
        console.error('Erro ao buscar alunos:', erro);
        alert('Não foi possível carregar os alunos. Verifique o servidor.');
    }
}

// 2. Criar ou atualizar aluno
form.addEventListener('submit', async (e) => {
    e.preventDefault();

    const aluno = {
        nome: inputNome.value.trim(),
        email: inputEmail.value.trim(),
        curso: inputCurso.value,
        telefone: inputTelefone.value.trim(),
        unidade: inputUnidade.value,
        cep: inputCep.value.trim()
    };

    btnSave.disabled = true;

    try {
        const editando = editandoID !== null;
        const url = editando
            ? `${API_URL}/${encodeURIComponent(editandoID)}`
            : API_URL;

        await requisitar(url, {
            method: editando ? 'PUT' : 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(aluno)
        });

        resetarFormulario();
        await carregarAlunos();
    } catch (erro) {
        console.error('Erro ao salvar:', erro);
        alert('Erro ao salvar os dados no servidor.');
    } finally {
        btnSave.disabled = false;
    }
});

// 3. Excluir aluno
async function deletarAluno(id) {
    try {
        await requisitar(`${API_URL}/${encodeURIComponent(id)}`, {
            method: 'DELETE'
        });

        if (String(editandoID) === String(id)) {
            resetarFormulario();
        }

        await carregarAlunos();
    } catch (erro) {
        console.error('Erro ao excluir:', erro);
        alert('Erro ao excluir aluno.');
    }
}

// 4. Editar aluno
function iniciarEdicao(id, nome, email, curso, telefone, cep, unidade) {
    editandoID = id;

    inputID.value = id;
    inputNome.value = nome ?? '';
    inputEmail.value = email ?? '';
    inputCurso.value = curso ?? '';
    inputTelefone.value = telefone ?? '';
    inputCep.value = cep ?? '';
    inputUnidade.value = unidade ?? '';

    btnSave.textContent = 'Atualizar Aluno';
    btnCancel.style.display = 'inline-block';

    inputNome.focus();
}

// 5. Cancelar edição
btnCancel.addEventListener('click', (e) => {
    e.preventDefault();
    resetarFormulario();
});

// 6. Resetar formulário
function resetarFormulario() {
    form.reset();
    inputID.value = '';
    editandoID = null;

    btnSave.textContent = 'Salvar Aluno';
    btnCancel.style.display = 'none';
}

// Carregar alunos ao iniciar
carregarAlunos();