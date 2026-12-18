import assert from 'node:assert/strict'
import { generateKeyPairSync, verify } from 'node:crypto'
import test from 'node:test'
import { COLUNAS } from '../src/planilha/estrutura.js'
import { obterPesquisas } from '../scripts/sincronizar.js'
import { lerPlanilhaGoogle } from '../scripts/planilhaGoogle.js'

const { privateKey, publicKey } = generateKeyPairSync('rsa', { modulusLength: 2048 })
const dados = {
  dataProtocolo: '14/05/2025', numeroProtocolo: '01/2025', instituicao: 'UFG', situacao: 'Em execução',
  titulo: 'Título interno', pesquisadorResponsavel: 'Nome privado', emailPesquisador: 'privado@example.org',
  distritoSanitario: 'Sul', unidadeSaude: 'Unidade A', programa: 'Medicina', natureza: 'Graduação',
}
const linhas = [COLUNAS.map(c => c.cabecalho), COLUNAS.map(c => dados[c.campo] ?? '')]
function ambiente() {
  return {
    URL_PLANILHA: 'https://docs.google.com/spreadsheets/d/exemplo/edit#gid=0',
    GOOGLE_SERVICE_ACCOUNT_JSON: JSON.stringify({
      client_email: 'teste@example.org', private_key: privateKey.export({ format: 'pem', type: 'pkcs8' }),
    }),
  }
}

function simularGoogle(t, valores, gid = 0) {
  t.mock.method(globalThis, 'fetch', async (url, options) => {
    if (url === 'https://oauth2.googleapis.com/token') {
      const [header, payload, signature] = options.body.get('assertion').split('.')
      assert.ok(verify('RSA-SHA256', Buffer.from(header + '.' + payload), publicKey, Buffer.from(signature, 'base64url')))
      const claims = JSON.parse(Buffer.from(payload, 'base64url'))
      assert.equal(claims.scope, 'https://www.googleapis.com/auth/spreadsheets.readonly')
      assert.equal(claims.aud, url)
      return Response.json({ access_token: 'simulado' })
    }
    assert.equal(options.headers.Authorization, 'Bearer simulado')
    if (url.endsWith('?fields=sheets(properties(sheetId))')) return Response.json({ sheets: [{ properties: { sheetId: gid } }] })
    assert.equal(url, 'https://sheets.googleapis.com/v4/spreadsheets/exemplo/values:batchGetByDataFilter')
    const filtro = JSON.parse(options.body)
    assert.deepEqual(filtro.dataFilters, [{ gridRange: { sheetId: gid } }])
    assert.equal(filtro.valueRenderOption, 'FORMATTED_VALUE')
    return valores instanceof Response ? valores : Response.json({ valueRanges: [{ valueRange: { values: valores } }] })
  })
}

test('consulta a aba pelo gid e cria uma base sem identificação pessoal', async t => {
  simularGoogle(t, linhas)
  const pesquisas = await obterPesquisas(ambiente())
  assert.equal(pesquisas.length, 1)
  assert.equal(pesquisas[0].situacao, 'em_execucao')
  assert.equal(pesquisas[0].mes, 5)
  assert.doesNotMatch(JSON.stringify(pesquisas), /Título interno|Nome privado|privado@|01\/2025|private_key/)
})

test('sem gid, consulta o identificador da primeira aba', async t => {
  simularGoogle(t, linhas, 32)
  const env = ambiente()
  env.URL_PLANILHA = env.URL_PLANILHA.split('#')[0]
  assert.equal((await obterPesquisas(env)).length, 1)
})

test('mantém a leitura do Google Sheets compartilhado e preserva caracteres especiais', async t => {
  const env = ambiente()
  delete env.GOOGLE_SERVICE_ACCOUNT_JSON
  t.mock.method(globalThis, 'fetch', async url => {
    assert.equal(String(url), 'https://docs.google.com/spreadsheets/d/exemplo/export?format=csv&gid=0')
    return new Response('a,b\r\n"campo, 1","linha\n2"', { headers: { 'content-type': 'text/csv' } })
  })
  assert.deepEqual(await lerPlanilhaGoogle(env), [['a','b'], ['campo, 1','linha\n2']])
})

test('não tenta leitura anônima quando a credencial está inválida', async t => {
  const consulta = t.mock.method(globalThis, 'fetch', () => { throw new Error('Não deveria consultar') })
  await assert.rejects(obterPesquisas({ ...ambiente(), GOOGLE_SERVICE_ACCOUNT_JSON: '{}' }), /conta de serviço/)
  assert.equal(consulta.mock.callCount(), 0)
})

test('rejeita endereços externos e identificador de aba inválido', async () => {
  await assert.rejects(lerPlanilhaGoogle({ URL_PLANILHA: 'https://example.org/spreadsheets/d/id' }), /URL_PLANILHA/)
  await assert.rejects(lerPlanilhaGoogle({ URL_PLANILHA: ambiente().URL_PLANILHA + 'x' }), /gid/)
})

for (const [caso, valores] of [['acesso negado', new Response(null, { status: 403 })], ['aba vazia', []],
  ['cabeçalho inválido', [['outro']]], ['sem registros', [linhas[0]]]]) {
  test('bloqueia a publicação em caso de ' + caso, async t => {
    simularGoogle(t, valores)
    await assert.rejects(obterPesquisas(ambiente()))
  })
}
