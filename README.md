# Dashboard de Pesquisas da SMS

Painel público da Secretaria Municipal de Saúde. Exibe pesquisas cadastradas, em execução e finalizadas, com filtros por ano e mês. A Escola mantém os registros no Google Sheets. O painel é somente para consulta.

[**Abrir o painel publicado**](https://dashboardsms.github.io/dashboard-pesquisas-sms/)

## Como hospedar uma cópia no GitHub Pages

O GitHub Actions lê o Google Sheets e gera o arquivo público `dados.json` junto com o site. O GitHub Pages serve os arquivos estáticos. Para hospedar, você precisa de um repositório com Actions e Pages disponíveis e acesso à planilha. Todo o processo pode ser feito pelo navegador.

### 1. Preparar o repositório

1. Faça um fork do [projeto](https://github.com/dashboardsms/dashboard-pesquisas-sms) na sua conta ou organização. Mantenha `main` como branch padrão. Para outro nome, ajuste as condições e o gatilho de publicação em [deploy-pages.yml](.github/workflows/deploy-pages.yml).
2. Na aba **Actions**, habilite os workflows do fork, se solicitado.
3. Em **Settings → Pages → Build and deployment → Source**, selecione **GitHub Actions**. Em **Settings → Environments → github-pages**, se houver regras de publicação, confirme que a `main` está autorizada.
4. Os segredos do repositório original não são copiados para o fork. Configure os seus nos passos seguintes.

### 2. Preparar a planilha

1. Abra uma planilha nativa do Google Sheets. Para começar do zero, copie a linha de cabeçalhos em [Formato dos dados](docs/dados/README.md) e cole em A1. Inclua ao menos uma pesquisa válida.
2. Em **Arquivo → Configurações**, escolha a localidade Brasil. Formate as datas como `DD/MM/AAAA` e os números de protocolo como texto simples.
3. Selecione a aba desejada e copie o endereço da barra do navegador, incluindo o `gid`. Exemplo de formato válido é `https://docs.google.com/spreadsheets/d/ID_DA_PLANILHA/edit#gid=0`. Sem `gid`, o painel lê a primeira aba.
4. Revise os campos exibidos, especialmente instituição, programa, distrito e unidade. Qualquer pessoa pode consultar o JSON publicado, inclusive os registros individuais que alimentam os gráficos. Não coloque dados pessoais nesses campos.

### 3. Autorizar a leitura de uma planilha privada (recomendado)

1. Selecione o projeto no console e [ative a Google Sheets API](https://console.cloud.google.com/apis/library/sheets.googleapis.com).
2. Abra [IAM e administrador → Contas de serviço](https://console.cloud.google.com/iam-admin/serviceaccounts). Crie uma conta exclusiva para o painel, por exemplo `painel-sms`. Não é necessário conceder papéis no projeto.
3. Abra a conta criada e copie o e-mail que termina em `iam.gserviceaccount.com`. No Google Sheets, clique em **Compartilhar** e adicione esse e-mail como **Leitor**. Mantenha o acesso geral **Restrito**.
4. Na conta de serviço, abra **Chaves → Adicionar chave → Criar nova chave → JSON**. Guarde o arquivo fora do repositório, por exemplo em `$HOME/painel-sms.json`. Se a organização bloquear a criação de chaves, solicite ao administrador uma credencial permitida para esta integração.

**Proteja a chave.** Não a envie ao GitHub, ao diretório `public/`, a variáveis `VITE_*` nem ao navegador. A conta tem acesso ao arquivo inteiro, mesmo que o painel consulte apenas uma aba. Se necessário, use uma planilha separada contendo só os campos indispensáveis.

### 4. Cadastrar os segredos no GitHub

No repositório, abra **Settings → Secrets and variables → Actions → Secrets → New repository secret**. Cadastre cada valor separadamente, sem aspas externas.

| Nome | Valor |
| --- | --- |
| `URL_PLANILHA` | Endereço completo da aba copiado no passo 2. Obrigatório. |
| `GOOGLE_SERVICE_ACCOUNT_JSON` | Conteúdo integral do arquivo JSON do passo 3. Necessário para a API v4 com planilha privada. |

Para uma planilha **já compartilhada por link e que só contenha informações públicas**, é possível usar apenas `URL_PLANILHA`. Nesse caso, o Actions lê a exportação CSV do próprio Google Sheets. Qualquer pessoa com o link pode ler o arquivo original inteiro. Se houver informações pessoais, mantenha o compartilhamento restrito e use a conta de serviço. Uma credencial inválida interrompe a execução sem tentar leitura anônima.

### 5. Publicar e validar

1. Abra **Actions → Deploy frontend to GitHub Pages → Run workflow**. Escolha `main` e confirme em **Run workflow**.
2. Abra a execução. A etapa **Gerar dados públicos do Google Sheets** informa o total de pesquisas. Confira se os jobs `build` e `deploy` concluíram com sucesso.
3. Clique na URL exibida no resumo de `deploy`. O padrão é `https://SEU-USUARIO.github.io/NOME-DO-REPOSITORIO/`. O caminho da aplicação é configurado automaticamente.
4. Acrescente `dados.json` à URL do site. Compare a quantidade de entradas em `pesquisas` com o painel sem filtros. Confira se os campos são adequados à divulgação pública.
5. Para testar a atualização, altere a situação de uma pesquisa em uma planilha de teste e repita o passo 1. Verifique a mudança no indicador e depois desfaça a edição.

## Como atualizar

- **Dados** — edite a planilha. O workflow solicita uma execução a cada 15 minutos, sujeita a atrasos do GitHub. O painel aberto verifica o JSON a cada minuto enquanto a aba estiver visível. A data do cabeçalho indica a geração da base publicada.
- **Código** — um push em `dev` que altere `frontend/` ou o workflow testa a aplicação e a leitura da planilha. A publicação ocorre pela `main` quando os mesmos caminhos mudam. Também é possível executar o workflow manualmente na `main`.
- **Falhas** — se a planilha não puder ser lida, não tiver pesquisas válidas ou tiver cabeçalhos incompatíveis, a execução falha antes do deploy. O site anterior continua disponível.

## Problemas comuns

| Sintoma | O que conferir |
| --- | --- |
| Workflow ausente ou sem execução agendada | Habilite Actions, confira a branch padrão e verifique se o agendamento está ativo. |
| Falha na leitura ou resposta 403/404 do Google | Confira a URL, o `gid`, a ativação da API, a validade da chave e o acesso de Leitor para o `client_email`. |
| Aba vazia ou cabeçalho inválido | Confira a [linha de cabeçalho](docs/dados/README.md) e os registros abaixo dela. |
| Deploy bloqueado | Execute pela `main` e confira as [regras do ambiente](docs/deploy.md). |
| Site sem dados | Confirme o endereço no resumo do deploy e abra `dados.json` na mesma subpasta. |

## Documentação

- [Teste local e estrutura do código](frontend/README.md)
- [Sincronização, privacidade e migração da versão anterior](docs/sincronizacao.md)
- [Arquitetura](docs/arquitetura.md) e [hospedagem no GitHub Pages](docs/deploy.md)
- [Requisitos](docs/levantamento-requisitos.md), [processos](docs/bpm.md), [casos de uso](docs/casos-de-uso.md) e [regras de negócio](docs/regras-de-negocio.md)
- [Pendências de validação](docs/pendencias-validacao.md) e [identidade visual](docs/prototipo/README.md)

## Créditos

Desenvolvido por **Bárbara, Jhulie, Helder e Lucas**.

Universidade Federal de Goiás (UFG) · PET-Saúde – Informação e Saúde Digital · Prefeitura de Goiânia

[Marca institucional da UFG](https://ufg.br/p/51425-marca-ufg)
