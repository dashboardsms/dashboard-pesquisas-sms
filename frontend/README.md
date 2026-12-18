# Desenvolvimento local

Use Node.js 24 e npm. A partir da raiz do projeto, execute em Bash ou Git Bash os comandos abaixo.

```bash
cd frontend
npm ci
npm test
npm run lint
npm run build
```

Os testes usam dados fictícios. Para visualizar uma cópia com dados reais, crie o arquivo local abaixo e preencha os valores conforme o [README](../README.md).

```bash
cp ../.env.example .env.local
```

Guarde a URL entre aspas duplas, preservando o `#gid`. Para uma planilha privada, use o JSON da conta de serviço em uma linha entre aspas simples, preservando os escapes `\n`. O Git ignora `.env.local`. Não use prefixo `VITE_` em segredos.

```bash
npm run dados
npm run preview
```

Abra o endereço que o Vite exibir no terminal. Para atualizar os dados, repita `npm run dados`. Cada novo build recria `dist/`, portanto gere os dados novamente depois dele.

Para edição com recarga automática, copie `dist/dados.json` para `public/dados.json` e execute `npm run dev`. A cópia é ignorada pelo Git. Remova-a após o teste. O fluxo de produção executa a geração em ambiente limpo no GitHub Actions.
