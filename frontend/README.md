# Desenvolvimento local

Use Node.js 24. A partir da raiz do repositório, execute em Bash ou Git Bash os comandos abaixo.

```bash
cd frontend
npm ci
npm test
npm run lint
npm run build
npx wrangler deploy --dry-run
```

Os testes simulam Google e KV. O último comando verifica o pacote sem publicar.

## Rodar o painel e a sincronização

1. Crie uma cópia da planilha para testes e siga os passos 2 e 3 do [guia de instalação](../README.md).
2. Em `frontend/`, execute `cp ../.env.example .dev.vars`. Preencha `URL_PLANILHA` entre aspas duplas para preservar o `#gid`. Em `GOOGLE_SERVICE_ACCOUNT_JSON`, coloque o JSON em uma linha entre aspas simples. Preserve os escapes `\n` da chave privada. O Git ignora `.dev.vars`.
3. Execute `npm run dev`. Abra a URL mostrada pelo Vite, normalmente `http://localhost:5173/`.
4. Em outro terminal, execute `curl "http://localhost:5173/cdn-cgi/local/scheduled"` com a porta indicada. Esse endereço do simulador local executa um ciclo do agendamento. Confira `http://localhost:5173/api/dados` e atualize o painel.
5. Para testar uma mudança, edite a planilha de teste e repita o passo 4. O armazenamento local fica em `.wrangler/`.

O painel em `src/components/PaginaPainel.jsx` calcula os indicadores a partir da base lida por `src/data/api.js`. O Worker e o gerador estático compartilham a conversão de `src/planilha/`, a validação de `src/lib/sanitizarPesquisas.js` e a integração em `worker/planilhaGoogle.js`.

Consulte [publicação no Pages](../docs/deploy.md) ou [publicação na Cloudflare](../README.md).
