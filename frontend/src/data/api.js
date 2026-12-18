// A publicação estática usa a mesma subpasta do site, mesmo no GitHub Pages.
const URL_DADOS = import.meta.env.VITE_DADOS_ESTATICOS === 'true'
  ? `${import.meta.env.BASE_URL}dados.json`
  : `${(import.meta.env.VITE_API_URL ?? '').replace(/\/+$/, '')}/api/dados`

/** Base publicada, ou `null` se a primeira sincronização ainda não terminou. */
export async function carregarBase() {
  const resposta = await fetch(URL_DADOS, { cache: 'no-store' })
  if (resposta.status === 404) return null
  if (!resposta.ok) throw new Error(`Falha ao carregar os dados (HTTP ${resposta.status}).`)
  return resposta.json()
}
