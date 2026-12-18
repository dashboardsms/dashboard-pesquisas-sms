# Dashboard de Pesquisas da SMS

Painel público da Secretaria Municipal de Saúde. Exibe pesquisas cadastradas, em execução e finalizadas, com filtros por ano e mês. A Escola mantém os registros no Google Sheets. O painel é somente para consulta.

## Escolha a hospedagem

| Opção | Como os dados chegam ao painel | Por onde começar |
| --- | --- | --- |
| GitHub Pages e Actions, sem Cloudflare | O Actions consulta a API do Google Sheets e publica o site com um arquivo JSON filtrado. O agendamento na branch padrão solicita duas atualizações por hora. | Faça os passos 2 e 3 e siga o [guia do GitHub Pages](docs/deploy.md). Dispensa instalação local. |
| Cloudflare Workers e KV | O Worker serve o site, consulta a API do Google Sheets a cada cinco minutos e guarda a última base válida. | Siga os passos 1 a 5 abaixo. |

O navegador verifica a base a cada minuto enquanto a aba está visível. A publicação pelo Pages também pode usar um Worker já hospedado. Se estiver atualizando uma instalação, leia as [orientações de migração](docs/sincronizacao.md) antes de trocar a fonte.

## 1. Preparar o computador para a Cloudflare

Instale [Git](https://git-scm.com/downloads) e [Node.js 24](https://nodejs.org/) com npm. Tenha acesso a uma [conta Cloudflare](https://dash.cloudflare.com/) e a um projeto no [Google Cloud](https://console.cloud.google.com/). Os comandos abaixo usam Bash, disponível também no Git Bash para Windows.

```bash
git clone --branch dev https://github.com/dashboardsms/dashboard-pesquisas-sms.git
cd dashboard-pesquisas-sms/frontend
node --version
npm ci
npm test
npm run lint
```

Mantenha o terminal em `frontend/` para os próximos passos. Os testes usam dados fictícios e dispensam credenciais.

## 2. Preparar a planilha

1. Abra uma planilha nativa do Google Sheets. Para começar do zero, copie a linha de cabeçalhos em [Formato dos dados](docs/dados/README.md) e cole em A1. Inclua ao menos uma pesquisa válida.
2. Em **Arquivo → Configurações**, escolha a localidade Brasil. Formate as datas como `DD/MM/AAAA` e os números de protocolo como texto simples.
3. Selecione a aba desejada e copie o endereço da barra do navegador, incluindo o `gid`. Exemplo de formato válido é `https://docs.google.com/spreadsheets/d/ID_DA_PLANILHA/edit#gid=0`. Sem `gid`, o painel lê a primeira aba.
4. Revise os campos exibidos, especialmente instituição, programa, distrito e unidade. Qualquer pessoa pode consultar o JSON publicado, inclusive os registros individuais que alimentam os gráficos. Não coloque dados pessoais nesses campos.

## 3. Autorizar a leitura no Google Cloud

1. Selecione o projeto no console e [ative a Google Sheets API](https://console.cloud.google.com/apis/library/sheets.googleapis.com).
2. Abra [IAM e administrador → Contas de serviço](https://console.cloud.google.com/iam-admin/serviceaccounts). Crie uma conta exclusiva para o painel, por exemplo `painel-sms`. Não é necessário conceder papéis no projeto.
3. Abra a conta criada e copie o e-mail que termina em `iam.gserviceaccount.com`. No Google Sheets, clique em **Compartilhar** e adicione esse e-mail como **Leitor**. Mantenha o acesso geral **Restrito**.
4. Na conta de serviço, abra **Chaves → Adicionar chave → Criar nova chave → JSON**. Guarde o arquivo fora do repositório, por exemplo em `$HOME/painel-sms.json`. Se a organização bloquear a criação de chaves, solicite ao administrador uma credencial permitida para esta integração.

Para hospedar sem Cloudflare, continue no [guia do GitHub Pages](docs/deploy.md).

**Proteja a chave.** Não a envie ao GitHub, ao diretório `public/`, a variáveis `VITE_*` nem ao navegador. A conta tem acesso ao arquivo inteiro, mesmo que o painel consulte apenas uma aba. Se necessário, use uma planilha separada contendo só os campos indispensáveis.

## 4. Criar o armazenamento e publicar na Cloudflare

No terminal em `frontend/`, autentique-se e confirme a conta que receberá a aplicação.

```bash
npx wrangler login
npx wrangler whoami
npx wrangler kv namespace create DADOS
```

Copie o `id` retornado pelo último comando. Edite [frontend/wrangler.jsonc](frontend/wrangler.jsonc) antes de publicar.

- Em `kv_namespaces`, substitua o `id` existente pelo seu. Mantenha o nome do binding `DADOS`. Em uma atualização da mesma instalação, reutilize o namespace atual.
- Em `name`, escolha um nome livre na conta. Para testar a `dev` sem afetar um painel existente, use outro nome, como `dashboard-pesquisas-sms-dev`, e outro namespace.
- Em `vars.ORIGENS_PERMITIDAS`, use `""` se o site e a API ficarem no mesmo Worker. Para servir o site também em outro domínio, veja [GitHub Pages](docs/deploy.md).

Salve o arquivo e execute os comandos abaixo. No primeiro deploy, conclua o cadastro do subdomínio `workers.dev` se o Wrangler solicitar. Copie a URL que ele mostrar.

```bash
npm run deploy
npx wrangler secret put URL_PLANILHA
npx wrangler secret put GOOGLE_SERVICE_ACCOUNT_JSON < "$HOME/painel-sms.json"
```

Quando o segundo comando pedir o valor, cole o link da aba sem aspas. Ajuste o caminho do último comando para o JSON baixado no passo 3. Os dois segredos pertencem ao Worker. Se preferir, cadastre-os em **Workers & Pages → seu Worker → Settings → Variables and Secrets** como **Secret**, usando o JSON completo no segundo campo.

## 5. Conferir a primeira atualização

1. Abra a URL do Worker. Até a primeira execução bem-sucedida, o painel mostra “Aguardando a primeira sincronização com o Google Sheets”. O agendamento pode levar alguns minutos para ser ativado.
2. Execute `npx wrangler tail` e acompanhe o próximo ciclo. Procure a contagem de pesquisas publicadas. Use `Ctrl+C` para sair.
3. Acesse `https://SEU-WORKER.SEU-SUBDOMINIO.workers.dev/api/dados`, substituindo o domínio pelo recebido. Confira `atualizadoEm` e `pesquisas`. Compare os totais com a aba selecionada.
4. Em uma planilha de teste, altere uma situação e confira o indicador após o próximo ciclo. Sem mudanças nos dados públicos, o horário permanece igual.

Para atualizar o código, rode `npm ci` e `npm run deploy` em `frontend/` com a configuração da instalação. Para atualizar os dados, basta editar o Google Sheets.

## Problemas comuns

| Sintoma | O que conferir |
| --- | --- |
| Erro de namespace no deploy | Confira a conta em `wrangler whoami` e o ID em `kv_namespaces`. |
| `/api/dados` responde 404 | Ainda não há uma base sincronizada. Verifique o Cron Trigger e os logs do Worker. |
| Autenticação do Google falha | Confira o JSON completo, a validade da chave e os dois segredos no Worker correto. |
| Google Sheets responde 403 ou 404 | Confira a API no projeto, o endereço da planilha e o compartilhamento com o `client_email` do JSON. |
| Aba vazia ou cabeçalho inválido | Confira o `gid` e os [nomes das colunas](docs/dados/README.md) nas dez primeiras linhas. A última base válida é preservada. |
| Site abre sem dados no GitHub Pages | Verifique `API_URL` e `ORIGENS_PERMITIDAS` e refaça a publicação do frontend. |

## Documentação

- [Teste local e estrutura do código](frontend/README.md)
- [Sincronização, privacidade e migração da versão anterior](docs/sincronizacao.md)
- [Arquitetura](docs/arquitetura.md) e [hospedagem no GitHub Pages](docs/deploy.md)
- [Requisitos](docs/levantamento-requisitos.md), [processos](docs/bpm.md), [casos de uso](docs/casos-de-uso.md) e [regras de negócio](docs/regras-de-negocio.md)
- [Pendências de validação](docs/pendencias-validacao.md) e [identidade visual](docs/prototipo/README.md)

## Créditos

Desenvolvido por **Bárbara, Jhulie, Helder e Lucas**.

Universidade Federal de Goiás (UFG) · PET-Saúde – Informação e Saúde Digital

[Marca institucional da UFG](https://ufg.br/p/51425-marca-ufg)
