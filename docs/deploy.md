# GitHub Pages com ou sem Cloudflare

O Pages hospeda o painel na raiz do domínio ou na subpasta do repositório. Use o workflow [Deploy frontend to GitHub Pages](../.github/workflows/deploy-pages.yml). O deploy substitui o site publicado no mesmo endereço.

## Somente GitHub Pages e Google Sheets

1. Coloque a versão deste projeto com o workflow atualizado na branch padrão do seu repositório para habilitar o agendamento. Ative o GitHub Actions se estiver usando um fork. Em **Settings → Pages → Build and deployment → Source**, escolha **GitHub Actions**.
2. Prepare a planilha, a API e a conta de serviço conforme os passos 2 e 3 do [README](../README.md).
3. Abra **Settings → Secrets and variables → Actions → Secrets → New repository secret**. Crie `URL_PLANILHA` com o endereço da aba e `GOOGLE_SERVICE_ACCOUNT_JSON` com o conteúdo integral do arquivo JSON. Não inclua aspas externas.
4. Na guia **Variables**, crie `DADOS_ESTATICOS` com o valor `true`. Nesse modo, `API_URL` é dispensável. O Google é consultado durante a publicação.
5. Em **Settings → Environments → github-pages**, confira se a branch que será publicada está autorizada. Restrinja o deploy às branches de confiança.
6. Abra **Actions → Deploy frontend to GitHub Pages → Run workflow**, selecione a branch com esta versão e execute. Após a conclusão de `deploy`, abra o link mostrado no resumo. A URL padrão é `https://SEU-USUARIO.github.io/NOME-DO-REPOSITORIO/`.
7. Abra `dados.json` no mesmo diretório do site. Confira os campos e o total de pesquisas. Faça uma alteração em uma planilha de teste, rode novamente e confirme o resultado.

O job gera `dist/dados.json` depois do build e publica apenas o diretório `dist/`. O horário indica a geração do arquivo. Se a leitura ou a validação falhar, a publicação é interrompida e o site anterior continua disponível. O agendamento solicita uma execução aos 17 e 47 minutos de cada hora e pode sofrer atrasos. [Agendamentos do GitHub](https://docs.github.com/en/actions/reference/workflows-and-actions/events-that-trigger-workflows#schedule) usam a branch padrão. Enquanto esta versão estiver só na `dev` de um repositório com `main` como padrão, publique a `dev` manualmente para renovar o arquivo.

## Pages com a API do Worker

1. Publique o Worker seguindo o [README](../README.md). Em `frontend/wrangler.jsonc`, inclua a origem do Pages em `ORIGENS_PERMITIDAS`, por exemplo `https://SEU-USUARIO.github.io` sem a subpasta e sem barra final. Separe várias origens por vírgula. Se alterar esse arquivo, publique o Worker novamente.
2. Configure a fonte do Pages como **GitHub Actions**. Em **Settings → Secrets and variables → Actions → Variables**, defina `API_URL` como a URL HTTPS do Worker, sem `/api/dados`. Deixe `DADOS_ESTATICOS` ausente ou com valor `false`.
3. Execute o workflow do passo 6. O painel consultará a API do Worker mesmo quando a página estiver hospedada no GitHub.

Nos dois modos, alterações em `frontend/` ou no workflow publicam automaticamente pela `main`. Na `dev`, um push nesses caminhos só publica se a mensagem do último commit contiver `[publicar]`. Uma nova publicação pela `main` pode substituir uma versão da `dev`.
