Fiz o botão Salvar funcionar conectando estas partes:
- HTML: corrigi os campos que estavam dentro do <select> e deixei os IDs iguais aos usados no JavaScript.
- JavaScript: ao clicar em Salvar, ele pega os valores e envia para /api/alunos com POST para cadastrar ou PUT para editar.
- Backend: corrigi o recebimento de todos os campos, incluindo CPF, telefone, CEP e unidade, e a gravação no db.json.
- Tabela: depois de salvar, o JavaScript busca os alunos novamente e atualiza a tela.
Também coloquei uma verificação para mostrar erro quando o servidor não consegue salvar.

## Como rodar

```bash
npm install
node server.js
```

Abra `http://localhost:3000`.
