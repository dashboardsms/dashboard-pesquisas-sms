# Sincronização e migração

A conta de serviço recebe permissão de **Leitor** na planilha. A autenticação usa o escopo `spreadsheets.readonly`. O código seleciona a aba indicada por `gid` e solicita os valores formatados à [API do Google Sheets](https://developers.google.com/workspace/sheets/api/reference/rest/v4/spreadsheets.values/batchGetByDataFilter). Sem identificador, consulta a primeira aba.

## O que se torna público

A conversão mantém ano, mês, situação, indicação de situação informada ou inferida, instituição, programa, natureza, distritos e unidades. O número de protocolo auxilia no tratamento de duplicatas. A última linha do mesmo protocolo prevalece. A conversão exclui linhas reservadas e descarta anotações, títulos, protocolos e colunas de identificação. Revise os campos publicados para evitar que textos livres revelem pessoas. Os logs de avisos mostram apenas tipo e quantidade.

O Worker grava em `DADOS` na chave `base-sheets` quando o conteúdo muda. A versão estática gera `dados.json` em cada publicação. Uma aba vazia, um cabeçalho incompatível ou uma falha de autenticação impede a substituição da última base válida. Confira os logs da Cloudflare ou a etapa de geração no Actions.

## Ao migrar uma instalação existente

1. Valide os totais em um ambiente de teste. A versão do Worker desta branch usa uma chave nova no KV. A primeira consulta retorna 404 até que haja uma sincronização bem-sucedida.
2. Para usar [somente o Pages](deploy.md), valide os dois segredos do Google no Actions e ative `DADOS_ESTATICOS`. Para usar o Worker, configure os segredos diretamente nele conforme o [README](../README.md).
3. Verifique o site publicado e confirme que a rotina anterior deixou de ser necessária. Se a branch padrão ainda contiver o agendamento antigo de sincronização, desative-o antes de remover seus segredos. Mantenha `URL_PLANILHA` onde a nova rotina precisar dele.
4. Remova a antiga `SENHA_IMPORTACAO` das configurações que já não a utilizam. Se a planilha tinha compartilhamento geral por link, restrinja-o assim que a nova leitura estiver validada e a rotina anterior estiver desligada.
5. Se optar pelo Pages estático, desative o Worker antigo apenas depois de confirmar que nenhum outro site depende dele. Publicar o frontend por si só não altera uma instalação antiga do Worker.
