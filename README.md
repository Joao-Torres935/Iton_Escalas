# ITON Escalas — Alpha 0.1

Protótipo demonstrativo criado do zero para a reunião de 04/01/2027. Todos os nomes, contas, locais e escalas são fictícios. Não utilize dados reais de funcionários nesta versão.

## Abrir a demonstração (sem instalação)
Abra o arquivo HTML independente `ITON Escalas - Alpha 0.1.html` no Chrome ou Edge. O arquivo já inclui o aplicativo compilado e não precisa de internet. Os dados são armazenados localmente quando o navegador permite.

Alternativamente, esta pasta contém a aplicação compilada. Com Node.js instalado, execute:
```sh
npm start
```
Abra http://localhost:4173/ no navegador. Os dados ficam no navegador dessa origem, separados dos dados do HTML aberto diretamente.

## Roteiro de demonstração
1. Escolha **Nível II — Administrador** e clique em Entrar.
2. Veja os 25 funcionários Nível I e a semana atual. Use as setas para navegar até a semana de 04/01/2027, caso necessário.
3. Digite Carlos Almeida no campo de pesquisa e clique em Pesquisar. A busca aceita partes do nome, ignora maiúsculas/minúsculas e acentos.
4. Clique em Editar escala, altere os horários de segunda-feira para 09:00–18:00 e salve.
5. Saia e faça login como **Nível I — Funcionário** (Carlos Almeida).
6. Consulte a escala atualizada e demonstre a confirmação de ciência.
7. Mostre que o Nível I não possui acesso ao menu Funcionários.
8. Opcionalmente, faça login como Nível III para mostrar a interface administrativa.

As contas demonstrativas têm a mesma senha: `iton123`. Selecionar um perfil na tela preenche e-mail e senha automaticamente:

| Perfil | E-mail |
|---|---|
| Nível I — Funcionário | funcionario@iton.test |
| Nível II — Administrador | rh@iton.test |
| Nível III — Diretoria | diretoria@iton.test |

## Desenvolvimento
Recomendação: Node.js 24 LTS, npm e Visual Studio Code.

```sh
npm ci
npm run dev
```
Abra o endereço indicado pelo Vite (normalmente http://localhost:5173).

Para gerar uma nova versão compilada e um HTML independente:
```sh
npm run build
npm run export:demo
```

## Estrutura
- `src/App.tsx`: login, navegação, cartões de escalas, pesquisa, editor e confirmação de ciência.
- `src/schedule.ts`: tipos, dados fictícios e regras de calendário, busca, permissões e validação.
- `src/styles.css`: interface responsiva em CSS.
- `src/main.tsx`: entrada React.
- `dist/`: compilação pronta para execução.
- `server.mjs`: servidor local da compilação, sem dependências externas.
- `scripts/export-demo.mjs`: exportação de uma demonstração HTML autocontida.
- `src/schedule.test.ts`: testes de regras.
- `tests/browser.mjs`: teste de fluxo com Playwright.

## Testes
```sh
npm test
```
Para os testes de navegação, instale um navegador compatível (`npx playwright-core install chromium` ou configure `CHROMIUM_PATH` com o executável do Chrome/Chromium) e mantenha o servidor iniciado em outro terminal.
```sh
npm run test:browser
```

## Limites da Alpha
- Login e autorização são apenas simulados no front-end. Não são controles de segurança de produção.
- As escalas, alterações e confirmações ficam apenas no armazenamento local do navegador; não há sincronização entre dispositivos ou contas reais.
- A confirmação de ciência é demonstrativa; não comprova jornada efetivamente trabalhada.
- As datas de Natal e Ano Novo são exemplos, não um calendário oficial de feriados.
- Níveis II e III têm as mesmas permissões nesta Alpha. Administração de usuários, permissões avançadas e auditoria ficam para depois.
- Não há API real, PostgreSQL, OAuth Google Workspace, notificações, publicação formal versionada ou instalação PWA nesta entrega.
- Alterar uma escala invalida sua confirmação de ciência demonstrativa. O histórico de versões e a persistência permanente serão implementados no back-end.

## Próxima etapa
Definir as entidades de usuários, unidades/clientes, escalas, dias de escala, confirmações e versões; implementar o back-end REST e PostgreSQL com autenticação e autorização verificadas no servidor; conectar o front-end; em seguida integrar Google Workspace, notificações e PWA.
