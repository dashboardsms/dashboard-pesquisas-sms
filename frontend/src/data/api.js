const URL_DADOS = `${import.meta.env.BASE_URL}dados.json`

export async function carregarBase() {
  const resposta = await fetch(URL_DADOS, { cache: 'no-store' })
  if (resposta.status === 404) return null
  if (!resposta.ok) throw new Error(`Falha ao carregar os dados (HTTP ${resposta.status}).`)
  return resposta.json()
}
