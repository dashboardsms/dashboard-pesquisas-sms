# Sincronização e migração

A conta de serviço recebe permissão de **Leitor** na planilha. A autenticação usa o escopo `spreadsheets.readonly`. O código seleciona a aba indicada por `gid` e solicita os valores formatados à [API do Google Sheets](https://developers.google.com/workspace/sheets/api/reference/rest/v4/spreadsheets.values/batchGetByDataFilter). Sem identificador, consulta a primeira aba.

## O que se torna público

A conversão mantém ano, mês, situação, indicação de situação informada ou inferida, instituição, programa, natureza, distritos e unidades. O número de protocolo auxilia no tratamento de duplicatas. A última linha do mesmo protocolo prevalece. A conversão exclui linhas reservadas e descarta anotações, títulos, protocolos e colunas de identificação. Revise os campos publicados para evitar que textos livres revelem pessoas. Os logs de avisos mostram apenas tipo e quantidade.

O GitHub Actions grava apenas o resultado filtrado em `dist/dados.json`. A etapa de publicação começa depois da validação. O site anterior é mantido se a planilha estiver inacessível, a aba não tiver registros válidos ou o cabeçalho for incompatível.

## Instalações com leitura por link

Quando apenas `URL_PLANILHA` está cadastrado, o processo usa a exportação CSV do próprio Google Sheets, preservando os valores exibidos. Esse modo é destinado a arquivos que podem ser lidos integralmente por quem tiver o link. Para migrar, adicione a conta de serviço como Leitor, cadastre `GOOGLE_SERVICE_ACCOUNT_JSON`, teste o workflow e restrinja o acesso geral no Google Sheets. Execute novamente para confirmar a leitura privada. Não publique a URL original em logs ou issues.

Ao trocar a chave, substitua o segredo no GitHub antes de revogar a chave anterior. Use uma conta de serviço dedicada e exclua o acesso a arquivos que o painel não utiliza.
