import assert from 'node:assert/strict'
import { generateKeyPairSync, verify } from 'node:crypto'
import test from 'node:test'
import { COLUNAS } from '../src/planilha/estrutura.js'
import worker from '../worker/index.js'
import { CHAVE_BASE } from '../worker/sincronizar.js'

const { privateKey, publicKey } = generateKeyPairSync('rsa', { modulusLength: 2048 })
const dados = {
  dataProtocolo: '14/05/2025', numeroProtocolo: '01/2025', instituicao: 'UFG', situacao: 'Em execução',
  titulo: 'Título interno', pesquisadorResponsavel: 'Nome privado', emailPesquisador: 'privado@example.org',
  distritoSanitario: 'Sul', unidadeSaude: 'Unidade A', programa: 'Medicina', natureza: 'Graduação',
}
const linhas = [COLUNAS.map(c => c.cabecalho), COLUNAS.map(c => dados[c.campo] ?? '')]
const req = (method) => new Request('https://teste.example/api/dados', {
  method, headers: { Origin: 'https://painel.example' },
})

function ambiente() {
  const kv = new Map([['base', 'legado']])
  return {
    URL_PLANILHA: 'https://docs.google.com/spreadsheets/d/exemplo/edit#gid=0',
    GOOGLE_SERVICE_ACCOUNT_JSON: JSON.stringify({
      client_email: 'teste@example.org', private_key: privateKey.export({ format: 'pem', type: 'pkcs8' }),
    }),
    ORIGENS_PERMITIDAS: 'https://painel.example',
    DADOS: {
      get: async (k, tipo) => tipo === 'json' ? JSON.parse(kv.get(k) ?? 'null') : kv.get(k),
      put: async (k, valor) => kv.set(k, valor),
    },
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

test('API somente leitura, mesmo com a base antiga', async () => {
  const env = ambiente()
  assert.equal((await worker.fetch(req('GET'), env)).status, 404)
  for (const method of ['PUT', 'POST', 'PATCH', 'DELETE']) {
    const resposta = await worker.fetch(req(method), env)
    assert.equal(resposta.status, 405)
    assert.equal(resposta.headers.get('Allow'), 'GET, OPTIONS')
  }
  const cors = await worker.fetch(req('OPTIONS'), env)
  assert.equal(cors.headers.get('Access-Control-Allow-Methods'), 'GET')
  assert.equal(cors.headers.get('Access-Control-Allow-Origin'), env.ORIGENS_PERMITIDAS)
  assert.equal(await env.DADOS.get(CHAVE_BASE), undefined)
})

test('sincroniza a aba zero, filtra dados privados e não regrava conteúdo idêntico', async t => {
  simularGoogle(t, linhas)
  const env = ambiente()
  const gravar = t.mock.method(env.DADOS, 'put')
  await worker.scheduled({}, env)
  const resposta = await worker.fetch(req('GET'), env)
  const base = await resposta.json()
  assert.equal(base.pesquisas.length, 1)
  assert.equal(base.pesquisas[0].situacao, 'em_execucao')
  assert.equal(base.pesquisas[0].mes, 5)
  assert.doesNotMatch(JSON.stringify(base), /Título interno|Nome privado|privado@|01\/2025|private_key/)
  await worker.scheduled({}, env)
  assert.equal(gravar.mock.callCount(), 1)
})

test('sem gid, consulta o identificador da primeira aba', async t => {
  simularGoogle(t, linhas, 32)
  const env = ambiente()
  env.URL_PLANILHA = env.URL_PLANILHA.split('#')[0]
  await worker.scheduled({}, env)
  assert.ok(await env.DADOS.get(CHAVE_BASE))
})

for (const [caso, valores] of [['acesso negado', new Response(null, { status: 403 })], ['aba vazia', []],
  ['cabeçalho inválido', [['outro']]], ['sem registros', [linhas[0]]]]) {
  test('preserva a última base em caso de ' + caso, async t => {
    simularGoogle(t, valores)
    const env = ambiente()
    await env.DADOS.put(CHAVE_BASE, '{"pesquisas":[]}')
    await assert.rejects(worker.scheduled({}, env))
    assert.equal(await env.DADOS.get(CHAVE_BASE), '{"pesquisas":[]}')
  })
}
