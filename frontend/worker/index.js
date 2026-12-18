import { CHAVE_BASE, sincronizar } from './sincronizar.js'

export default {
  async scheduled(_evento, env) {
    await sincronizar(env)
  },

  async fetch(request, env) {
    const headers = new Headers({ 'Cache-Control': 'no-store', Vary: 'Origin' })
    const origem = request.headers.get('Origin')
    const permitidas = (env.ORIGENS_PERMITIDAS ?? '').split(',').map((item) => item.trim())
    if (origem && permitidas.includes(origem)) {
      headers.set('Access-Control-Allow-Origin', origem)
      headers.set('Access-Control-Allow-Methods', 'GET')
    }

    if (new URL(request.url).pathname !== '/api/dados') {
      return Response.json({ erro: 'Rota não encontrada.' }, { status: 404, headers })
    }
    if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers })
    if (request.method !== 'GET') {
      headers.set('Allow', 'GET, OPTIONS')
      return Response.json({ erro: 'Método não permitido.' }, { status: 405, headers })
    }

    const base = await env.DADOS.get(CHAVE_BASE)
    if (!base) {
      return Response.json({ erro: 'Aguardando a primeira sincronização.' }, { status: 404, headers })
    }
    headers.set('Content-Type', 'application/json; charset=utf-8')
    return new Response(base, { headers })
  },
}
