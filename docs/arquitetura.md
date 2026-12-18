# Arquitetura e fluxo de dados

A equipe mantém os registros no Google Sheets. A conta de serviço só precisa de acesso de leitura. A mesma rotina de conversão funciona em duas opções de hospedagem.

```mermaid
flowchart TD
    E[Escola] -->|Edita| G[Google Sheets]
    G -->|API v4| S[Leitura, normalização e validação]
    S -->|Modo estático| A[GitHub Actions]
    A -->|Publica o site e dados.json| P[GitHub Pages]
    S -->|Modo Worker| K[(Cloudflare KV)]
    K -->|GET /api/dados| W[Cloudflare Worker]
    P --> N[Painel React no navegador]
    W --> N
```

| Componente | Responsabilidade |
| --- | --- |
| `frontend/worker/planilhaGoogle.js` | Autentica a conta de serviço e lê a aba pelo identificador numérico. |
| `frontend/worker/sincronizar.js` | Converte os registros, valida os campos públicos e, no modo Worker, grava mudanças no KV. |
| `frontend/scripts/gerarDados.js` | No modo estático, escreve a base pública no diretório de publicação. |
| `frontend/worker/index.js` | Trata a tarefa agendada e a API de leitura do Worker. |
| `frontend/src/data/api.js` | Busca o JSON relativo à raiz do site ou consulta a API configurada. |
| `frontend/src/lib/indicadores.js` | Calcula os indicadores com os filtros selecionados pelo visitante. |

O painel não recebe chaves, links privados nem os registros originais. A base pública contém dados filtrados por pesquisa. A opção híbrida serve o frontend no Pages e consulta o Worker autorizado em outra origem.

Veja [configuração](../README.md), [publicação no Pages](deploy.md) e [sincronização](sincronizacao.md).
