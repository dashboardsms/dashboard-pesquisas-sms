# Operação do GitHub Pages

A [instalação completa](../README.md) usa o workflow [Deploy frontend to GitHub Pages](../.github/workflows/deploy-pages.yml).

| Evento | Resultado |
| --- | --- |
| Push em `dev` com mudanças no frontend ou workflow | Valida testes, build e leitura da planilha. |
| Push em `main` com essas mudanças | Valida e publica. |
| Execução manual | Valida a branch escolhida. Publica somente na `main`. |
| Agendamento na branch padrão | Solicita a atualização aos 7, 22, 37 e 52 minutos de cada hora. |

Para verificar uma execução, abra **Actions**, selecione o workflow e confira o primeiro passo que falhou. Após corrigir um segredo, execute o workflow novamente pela `main`. Para corrigir código, valide a alteração na `dev` e incorpore o commit aprovado à `main`.

O ambiente `github-pages` deve autorizar a branch de produção. Em **Settings → Environments → github-pages → Deployment branches and tags**, confira a regra da `main`. Não é necessário liberar a `dev` para publicar.

O agendamento pode atrasar. Em repositórios públicos, o GitHub pode suspendê-lo após 60 dias de inatividade. Para reativar, abra **Actions**, selecione o workflow e use **Enable workflow**. Consulte a [documentação de agendamentos](https://docs.github.com/en/actions/reference/workflows-and-actions/events-that-trigger-workflows#schedule).

Antes de divulgar, abra o link do job de deploy e confirme o carregamento de `dados.json`, dos indicadores e das duas marcas no rodapé.
