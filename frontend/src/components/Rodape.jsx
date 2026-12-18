export function Rodape() {
  return (
    <footer className="mt-8 border-t border-neutral-200 bg-white px-4 py-5 text-center">
      <div className="flex items-center justify-center gap-6 sm:gap-9">
        <img
          src={`${import.meta.env.BASE_URL}ufg.png`}
          alt="Universidade Federal de Goiás (UFG)"
          width="313"
          height="565"
          className="h-14 w-auto sm:h-16"
        />
        <img
          src={`${import.meta.env.BASE_URL}pet-saude.webp`}
          alt="PET-Saúde – Informação e Saúde Digital"
          width="540"
          height="540"
          className="size-16 sm:size-18"
        />
        {/* O arquivo original tem uma margem branca maior na base. */}
        <img
          src={`${import.meta.env.BASE_URL}prefeitura-goiania.webp`}
          alt="Prefeitura de Goiânia"
          width="900"
          height="900"
          className="-mx-2 -my-2 size-22 translate-y-2 sm:size-24"
        />
      </div>
      <p className="mt-3 text-xs text-neutral-600">
        Desenvolvido por <strong className="block font-semibold sm:inline">Bárbara, Jhulie, Helder e Lucas</strong>
      </p>
    </footer>
  )
}
