import { writeFile } from 'node:fs/promises'
import { obterPesquisas } from '../worker/sincronizar.js'

// Executado no Actions depois do build. Somente o resultado filtrado entra no artefato.
const pesquisas = await obterPesquisas(process.env)
const base = { atualizadoEm: new Date().toISOString(), pesquisas }
await writeFile(new URL('../dist/dados.json', import.meta.url), JSON.stringify(base))
console.log(`Pesquisas preparadas para o GitHub Pages: ${pesquisas.length}.`)
