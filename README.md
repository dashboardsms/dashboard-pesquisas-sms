# Dashboard de Pesquisas da SMS

[**Abrir o painel da Secretaria Municipal de Saúde**](https://dashboardsms.github.io/dashboard-pesquisas-sms/)

O painel mostra as pesquisas cadastradas, em execução e finalizadas. A equipe edita a planilha no Google Sheets. O GitHub Actions prepara os dados e o GitHub Pages publica o site.

**A planilha continua a mesma.** Para hospedar o painel em outro endereço, use a aba que a equipe já mantém. Não é preciso copiar os registros, renomear colunas, instalar programas ou editar código.

| O que você precisa fazer? | Onde começar |
| --- | --- |
| Atualizar o painel que já está no ar | [Atualizar o painel atual](#atualizar-o-painel-atual) |
| Hospedar em outra conta ou organização | [Hospedar em outra conta](#hospedar-em-outra-conta) |
| Corrigir uma falha | [Solução de problemas](#solução-de-problemas) |

## Atualizar o painel atual

**Para atualizar uma pesquisa**, edite a aba de sempre no Google Sheets. O GitHub agenda a sincronização a cada 15 minutos. Pode haver atrasos. Com a página visível, o painel verifica a versão publicada a cada minuto.

**Para publicar agora**, abra a [automação do painel da SMS](https://github.com/dashboardsms/dashboard-pesquisas-sms/actions/workflows/deploy-pages.yml), clique em **Run workflow**, escolha `main` e confirme em **Run workflow**. Você precisa de permissão de escrita no repositório.

Se o site já está configurado neste repositório, **mantenha os segredos existentes**. Os passos abaixo são para uma nova hospedagem.

## Hospedar em outra conta

Você pode fazer tudo pelo navegador. Tenha em mãos uma conta no GitHub, permissão para configurar o novo repositório e o link da aba usada pela equipe.

### 1. Copie apenas o projeto

1. Abra [Criar uma cópia no GitHub](https://github.com/dashboardsms/dashboard-pesquisas-sms/fork). Essa cópia do código se chama *fork*.
2. Em **Owner**, selecione a conta ou organização que hospedará o site. Mantenha o nome `dashboard-pesquisas-sms` e a branch padrão `main`. Clique em **Create fork**.
3. Confira se o nome da sua conta ou organização aparece antes do nome do projeto. Faça os próximos passos **dentro dessa cópia**.
4. Abra **Actions**. Se aparecer um aviso sobre automações desativadas, revise o [arquivo de publicação](.github/workflows/deploy-pages.yml) e habilite a execução.
5. Abra **Settings → Pages**. Em **Build and deployment → Source**, escolha **GitHub Actions**. A automação já vem pronta.

### 2. Conecte a planilha existente

O GitHub não copia os segredos para o novo repositório. Um segredo é um valor guardado nas configurações para uso pela automação.

1. Abra a planilha original no Google Sheets e selecione **a mesma aba usada pelo painel**. Se estiver em dúvida, peça o link à pessoa responsável pela base.
2. Copie o endereço completo da barra do navegador. Mantenha o trecho `gid`, que identifica a aba. Sem ele, o painel lê a primeira aba.
3. No novo repositório, acesse **Settings → Secrets and variables → Actions → Secrets → New repository secret**.
4. Em **Name**, digite `URL_PLANILHA`. Em **Secret**, cole o endereço completo, sem aspas. Clique em **Add secret**.

**Confira o acesso em Compartilhar, no Google Sheets.** Mantenha as permissões atuais.

| Acesso da planilha | Próximo passo |
| --- | --- |
| Qualquer pessoa com o link pode ler e baixar o arquivo | Se todo o arquivo puder ser público, basta `URL_PLANILHA`. Siga para o passo 3. |
| Restrito ou disponível apenas para a organização | Use a conta de serviço abaixo para ler a planilha pela API do Google Sheets. |

<details>
<summary><strong>Como configurar a conta de serviço para uma planilha restrita</strong></summary>

Se a equipe já tem uma conta de serviço autorizada, peça ao administrador que cadastre a credencial no novo repositório conforme o item 4. Para criar uma conta dedicada, siga todos os itens.

1. No [Google Cloud](https://console.cloud.google.com/), selecione ou crie um projeto e [ative a Google Sheets API](https://console.cloud.google.com/apis/library/sheets.googleapis.com).
2. Abra [Contas de serviço](https://console.cloud.google.com/iam-admin/serviceaccounts) e clique em **Criar conta de serviço**. Use um nome como `painel-sms`. Não é necessário conceder papéis no projeto.
3. Copie o e-mail da conta criada. Peça ao responsável pela planilha que adicione esse e-mail como **Leitor**, mantendo o acesso geral restrito. No Google Cloud, abra a conta e escolha **Chaves → Adicionar chave → Criar nova chave → JSON → Criar**.
4. Volte a **New repository secret**. Em **Name**, digite `GOOGLE_SERVICE_ACCOUNT_JSON`. Em **Secret**, cole o conteúdo completo do arquivo JSON, incluindo as chaves de abertura e fechamento. Clique em **Add secret**.

Guarde o arquivo em local seguro. Nunca adicione a chave ao código, às issues ou a mensagens. Se a organização bloquear a criação de chaves, consulte o administrador do Google Cloud.

</details>

> [!IMPORTANT]
> O acesso por link permite ler **todas as abas** do arquivo original. Se houver dados internos, use o modo restrito com a equipe responsável. Mesmo com a planilha privada, o painel publica um registro filtrado por pesquisa em `dados.json`. [Confira quais campos ficam públicos](docs/sincronizacao.md) antes de publicar.

### 3. Publique o site

1. Na aba **Actions** da sua cópia, selecione **Deploy frontend to GitHub Pages** à esquerda.
2. Clique em **Run workflow**, escolha **main** e confirme em **Run workflow**.
3. Abra a execução mais recente. Aguarde as duas etapas ficarem verdes. **build** prepara o site e os dados. **deploy** publica o resultado.
4. Clique no endereço exibido em **deploy** ou abra **Settings → Pages → Visit site**.

Se manteve o nome do repositório, o link terá o formato `https://SUA-CONTA.github.io/dashboard-pesquisas-sms/`. Use o nome da conta ou organização no lugar de `SUA-CONTA`.

### 4. Confira sem alterar a planilha

- [ ] Abra o novo site e o [painel original](https://dashboardsms.github.io/dashboard-pesquisas-sms/) sem filtros de ano ou mês.
- [ ] Compare os totais de pesquisas cadastradas, em execução e finalizadas. Se os horários de atualização forem diferentes, aguarde a próxima sincronização antes de comparar novamente.
- [ ] Na execução do GitHub, abra **build → Gerar dados públicos do Google Sheets**. O total informado deve coincidir com o cartão de pesquisas cadastradas.
- [ ] Teste um filtro de ano e confira as três logos no rodapé.

Depois disso, a equipe continua trabalhando na mesma planilha. Cada site tem seu próprio agendamento e pode atualizar em um horário diferente.

## Solução de problemas

Abra **Actions**, selecione a execução com erro e veja qual etapa falhou. Após a correção, repita o passo 3. Se a geração dos dados falhar, a versão anterior continua no ar.

| Sintoma | O que fazer |
| --- | --- |
| Não encontro **Settings** ou **Pages** | Confira se abriu a sua cópia e se tem permissão para administrá-la. |
| Não aparece **Run workflow** | Habilite as automações em **Actions** e clique em **Deploy frontend to GitHub Pages**. Confira se `main` é a branch padrão. |
| Falha ao ler a planilha ou erro 403/404 | Confira `URL_PLANILHA` e o `gid`. Se o acesso for restrito, confira a chave, a API e a permissão de Leitor da conta de serviço. |
| Aba vazia ou cabeçalho inválido | Confira primeiro se selecionou a aba correta. Consulte o [formato esperado](docs/dados/README.md) antes de pedir qualquer alteração na planilha original. |
| **build** passou, mas **deploy** foi pulado | Execute pela `main`. A `dev` apenas valida a aplicação. Se houver bloqueio, confira as [regras de publicação](docs/deploy.md). |
| A sincronização automática parou | Em **Actions**, abra a automação e clique em **Enable workflow** se estiver desativada. O GitHub pode suspender agendamentos após 60 dias sem atividade em repositórios públicos. |

<details>
<summary><strong>Teste opcional com duas pesquisas fictícias em uma planilha separada</strong></summary>

Use apenas para testar uma instalação isolada. **Não cole o exemplo na planilha da SMS nem troque o link da instalação em produção.**

Em uma [planilha de teste](https://sheets.new/), escolha a localidade Brasil em **Arquivo → Configurações**. Formate a coluna B como **Texto simples**. Copie o bloco inteiro e cole em A1. Ele deve ocupar de A1 até O3.

```text
Data de protocolo	Número de protocolo	IES / Instituição	Programa	Natureza da pesquisa	Acompanhamento do processo	Situação	Cobrar da AT	Declaração de anuência	Parecer CEP	Autorização de coleta de dados	Período de coleta de dados	Previsão entrega relatório parcial/final	Distrito Sanitário	Unidade de Saúde
12/03/2026	01/2026	UFG	Enfermagem	Graduação		Em execução							Sul	Unidade Exemplo A
20/04/2026	02/2026	UFG	Enfermagem	Graduação		Finalizada							Norte	Unidade Exemplo B
```

Conecte essa planilha somente ao repositório de teste e publique. Sem filtros, o resultado esperado é **2 cadastradas, 1 em execução e 1 finalizada**. Alterando G2 para **Finalizada** e publicando de novo, o resultado passa a **2 cadastradas, 0 em execução e 2 finalizadas**.

</details>

## Documentação complementar

- [Formato da planilha](docs/dados/README.md) e [campos publicados e privacidade](docs/sincronizacao.md)
- [Operação do GitHub Pages](docs/deploy.md), [arquitetura](docs/arquitetura.md) e [desenvolvimento local](frontend/README.md)
- [Requisitos](docs/levantamento-requisitos.md), [processos](docs/bpm.md), [casos de uso](docs/casos-de-uso.md) e [regras de negócio](docs/regras-de-negocio.md)
- [Pendências de validação](docs/pendencias-validacao.md) e [identidade visual](docs/prototipo/README.md)

## Créditos

Desenvolvido por **Bárbara, Jhulie, Helder e Lucas**.

[Universidade Federal de Goiás (UFG)](https://ufg.br/p/51425-marca-ufg) · PET-Saúde – Informação e Saúde Digital · Prefeitura de Goiânia
