# Mapeamento de Processos de Negócio (BPM)

## Processo original — AS-IS

O acompanhamento das pesquisas é realizado a partir de uma planilha Excel. A escola alimenta e atualiza os registros diariamente, conforme o andamento das pesquisas.

Fluxo resumido:

1. Receber informações da pesquisa.
2. Registrar a pesquisa na planilha Excel.
3. Atualizar diariamente os dados e a situação da pesquisa.
4. Consultar a planilha para acompanhar o andamento e consolidar informações.

A análise consolidada depende atualmente da consulta direta à planilha.

## Processo com o painel — TO-BE

O processo proposto mantém a planilha como fonte operacional e acrescenta uma camada de validação, processamento e publicação automática no dashboard.

### Raias BPMN

1. Escola / Responsável pela Base
2. Responsável pelo Dashboard
3. Sistema / Dashboard
4. Usuário (Servidor / Público)

### Fluxo proposto

**Escola / Responsável pela Base**
- Receber informações das pesquisas.
- Registrar pesquisa no Google Sheets.
- Atualizar diariamente os dados da pesquisa.

**Responsável pelo Dashboard**
- Acompanhar a sincronização automática.
- Verificar consistência e completude.
- Se houver inconsistência, solicitar correção.
- Conferir os totais do painel após a sincronização.

**Sistema / Dashboard**
- Ler a aba configurada pela API do Google Sheets.
- Classificar pesquisas por situação.
- Calcular os indicadores gerais.
- Gerar visualizações das pesquisas em execução.
- Atualizar o dashboard.
- Publicar no site da SMS.

**Usuário**
- Acessar o site da SMS.
- Acessar o dashboard.
- Selecionar o ano.
- Visualizar indicadores, gráficos e tabelas.

## Decisão de consistência

O gateway exclusivo "Dados consistentes?" possui duas saídas:

- **Não:** retorna para correção da planilha pela Escola / Responsável pela Base.
- **Sim:** segue para processamento pelo Sistema / Dashboard.
