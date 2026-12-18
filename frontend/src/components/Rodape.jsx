import { Landmark } from 'lucide-react'

const ANO_ATUAL = new Date().getFullYear()

export function Rodape() {
  return (
    <footer className="mt-12 border-t border-neutral-200 bg-white">
      <div className="mx-auto flex max-w-[1600px] flex-col items-center gap-5 px-4 py-8 text-center sm:px-6">
        <div className="flex items-center justify-center gap-9 sm:gap-12">
          <img
            src={`${import.meta.env.BASE_URL}ufg.png`}
            alt="Universidade Federal de Goiás (UFG)"
            width="313"
            height="565"
            className="h-24 w-auto"
          />
          <img
            src={`${import.meta.env.BASE_URL}pet-saude.webp`}
            alt="PET-Saúde – Informação e Saúde Digital"
            width="540"
            height="540"
            className="size-28"
          />
        </div>
        <ul aria-label="Instituições responsáveis" className="flex flex-wrap items-center justify-center gap-x-10 gap-y-4">
          <li className="flex items-center gap-2">
            <span className="rounded bg-marca-600 px-1.5 py-0.5 text-sm font-black tracking-tight text-white">SUS</span>
            <span className="text-left text-xs leading-tight text-neutral-600">
              Sistema Único
              <br />
              de Saúde
            </span>
          </li>
          <li className="flex items-center gap-2">
            <span className="text-lg font-bold text-marca-600">SMS</span>
            <span className="text-left text-xs leading-tight text-neutral-600">
              Secretaria Municipal
              <br />
              de Saúde
            </span>
          </li>
          <li className="flex items-center gap-2">
            <Landmark className="size-6 text-marca-600" aria-hidden />
            <span className="text-left text-xs leading-tight text-neutral-600">
              Prefeitura
              <br />
              Municipal
            </span>
          </li>
        </ul>
        <div className="space-y-1 border-t border-neutral-200 px-3 pt-4">
          <p className="text-sm text-neutral-700">
            Desenvolvido por <strong className="block font-semibold sm:inline">Bárbara, Jhulie, Helder e Lucas</strong>
          </p>
          <p className="text-xs text-neutral-500">© {ANO_ATUAL} Secretaria Municipal de Saúde · Dashboard de Pesquisas</p>
        </div>
      </div>
    </footer>
  )
}
