import { sanitizarPesquisas } from '../src/lib/sanitizarPesquisas.js'
import { converterPlanilha } from '../src/planilha/converterPlanilha.js'
import { extrairRegistros } from '../src/planilha/lerPlanilha.js'
import { lerPlanilhaGoogle } from './planilhaGoogle.js'

export async function obterPesquisas(env) {
  const linhas = await lerPlanilhaGoogle(env)
  const leitura = extrairRegistros([{ nome: 'Google Sheets', linhas }])
  const resultado = converterPlanilha(leitura)
  if (resultado.erros.length) throw new Error(resultado.erros.join(' '))
  const base = sanitizarPesquisas(resultado)
  if (base.erro) throw new Error(base.erro)
  if (!base.pesquisas.length) throw new Error('Nenhuma pesquisa válida. A última base foi mantida.')

  // Ocorrências podem conter valores das células. Registre só as contagens.
  for (const aviso of resultado.avisos) console.warn(aviso.titulo, aviso.ocorrencias.length)
  return base.pesquisas
}
