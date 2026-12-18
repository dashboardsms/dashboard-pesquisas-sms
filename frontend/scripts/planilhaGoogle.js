import { importPKCS8, SignJWT } from 'jose'

const TOKEN_URL = 'https://oauth2.googleapis.com/token'
const ESCOPO = 'https://www.googleapis.com/auth/spreadsheets.readonly'

async function obterToken(credencial) {
  let assertion
  try {
    const { client_email, private_key } = JSON.parse(credencial)
    if (!client_email || !private_key) throw new Error()
    const chave = await importPKCS8(private_key, 'RS256')
    assertion = await new SignJWT({ scope: ESCOPO })
      .setProtectedHeader({ alg: 'RS256' })
      .setIssuer(client_email)
      .setAudience(TOKEN_URL)
      .setIssuedAt()
      .setExpirationTime('10m')
      .sign(chave)
  } catch {
    throw new Error('Confira o JSON da conta de serviço em GOOGLE_SERVICE_ACCOUNT_JSON.')
  }

  const resposta = await fetch(TOKEN_URL, {
    method: 'POST',
    body: new URLSearchParams({ grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer', assertion }),
    signal: AbortSignal.timeout(15_000),
  })
  if (!resposta.ok) throw new Error(`Falha na autenticação do Google (HTTP ${resposta.status}).`)
  const { access_token } = await resposta.json()
  if (!access_token) throw new Error('O Google não retornou um token de acesso.')
  return access_token
}

export async function lerPlanilhaGoogle(env) {
  const link = URL.parse(env.URL_PLANILHA)
  const id = link?.pathname.match(/^\/spreadsheets\/d\/([\w-]+)(?:\/|$)/)?.[1]
  if (!id || link.origin !== 'https://docs.google.com') throw new Error('Confira URL_PLANILHA.')
  const gid = new URLSearchParams(link.hash.slice(1)).get('gid') ?? link.searchParams.get('gid')
  if (gid !== null && !/^\d+$/.test(gid)) throw new Error('Confira o gid da aba em URL_PLANILHA.')

  // Planilhas já compartilhadas por link continuam legíveis sem credenciais.
  // Com conta de serviço configurada, qualquer falha interrompe a publicação.
  if (!env.GOOGLE_SERVICE_ACCOUNT_JSON) return lerAbaCompartilhada(id, gid)

  const token = await obterToken(env.GOOGLE_SERVICE_ACCOUNT_JSON)
  const url = `https://sheets.googleapis.com/v4/spreadsheets/${id}`
  async function consultar(caminho, corpo) {
    const resposta = await fetch(url + caminho, {
      method: corpo ? 'POST' : 'GET',
      headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
      body: JSON.stringify(corpo),
      signal: AbortSignal.timeout(15_000),
    })
    if (!resposta.ok) throw new Error(`Falha ao consultar a API do Google Sheets (HTTP ${resposta.status}).`)
    return resposta.json()
  }

  // Sem gid, usa a primeira aba, que pode ter um identificador diferente de zero.
  const sheetId = gid === null
    ? (await consultar('?fields=sheets(properties(sheetId))')).sheets?.[0]?.properties?.sheetId
    : Number(gid)
  if (!Number.isSafeInteger(sheetId)) throw new Error('Aba do Google Sheets não encontrada.')
  const dados = await consultar('/values:batchGetByDataFilter', {
    dataFilters: [{ gridRange: { sheetId } }],
    majorDimension: 'ROWS',
    valueRenderOption: 'FORMATTED_VALUE',
  })
  return dados.valueRanges?.[0]?.valueRange?.values ?? []
}

async function lerAbaCompartilhada(id, gid) {
  const url = new URL(`https://docs.google.com/spreadsheets/d/${id}/export`)
  url.searchParams.set('format', 'csv')
  if (gid !== null) url.searchParams.set('gid', gid)
  const resposta = await fetch(url, { signal: AbortSignal.timeout(20_000) })
  if (!resposta.ok || !resposta.headers.get('content-type')?.startsWith('text/csv')) {
    throw new Error('Aba indisponível. Confira URL_PLANILHA e o acesso de leitura da conta de serviço.')
  }
  return lerCsv(await resposta.text())
}

/** Linhas de um CSV (RFC 4180): campos entre aspas podem ter vírgulas, quebras de linha e aspas dobradas (""). */
export function lerCsv(texto) {
  const linhas = []
  let linha = []
  let campo = ''
  let entreAspas = false

  for (let indice = texto.charCodeAt(0) === 0xfeff ? 1 : 0; indice < texto.length; indice++) {
    const caractere = texto[indice]
    if (entreAspas) {
      if (caractere !== '"') campo += caractere
      else if (texto[indice + 1] === '"') campo += texto[++indice]
      else entreAspas = false
    } else if (caractere === '"') {
      entreAspas = true
    } else if (caractere === ',') {
      linha.push(campo)
      campo = ''
    } else if (caractere === '\n' || caractere === '\r') {
      if (caractere === '\r' && texto[indice + 1] === '\n') indice++
      linhas.push([...linha, campo])
      linha = []
      campo = ''
    } else {
      campo += caractere
    }
  }
  if (campo || linha.length > 0) linhas.push([...linha, campo])
  return linhas
}
