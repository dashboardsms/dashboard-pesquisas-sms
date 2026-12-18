# Arquitetura

```mermaid
flowchart LR
    E[Escola] -->|Edita| G[Google Sheets]
    G -->|Uma aba| A[GitHub Actions]
    A -->|Valida e filtra| D[Site e dados.json]
    D -->|Deploy da main| P[GitHub Pages]
    P -->|Arquivos estáticos| N[Painel React]
```

| Componente | Responsabilidade |
| --- | --- |
| `frontend/scripts/planilhaGoogle.js` | Lê a aba da planilha em ambiente de build. |
| `frontend/scripts/sincronizar.js` | Converte os registros e valida a lista de campos públicos. |
| `frontend/scripts/gerarDados.js` | Grava o resultado filtrado em `dist/dados.json`. |
| `.github/workflows/deploy-pages.yml` | Testa, compila, gera os dados e publica o diretório `dist/`. |
| `frontend/src/data/api.js` | Lê o JSON da mesma origem do site, respeitando a subpasta do Pages. |
| `frontend/src/lib/indicadores.js` | Calcula os indicadores conforme os filtros do visitante. |

Somente a etapa de geração recebe os segredos. O navegador recebe os registros filtrados e os arquivos do site. Veja [hospedagem](../README.md) e [privacidade](sincronizacao.md).
