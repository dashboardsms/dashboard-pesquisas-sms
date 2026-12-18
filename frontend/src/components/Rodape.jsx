export function Rodape() {
  return (
    <footer className="mt-8 border-t border-neutral-200 bg-white px-4 py-5 text-center">
      <div className="flex items-center justify-center gap-5 sm:gap-8">
        <img
          src={`${import.meta.env.BASE_URL}ufg.webp`}
          alt="Universidade Federal de Goiás (UFG)"
          width="384"
          height="587"
          className="h-12 w-auto sm:h-13.5"
        />
        {/* Mostra o símbolo e o nome sem a legenda inferior da arte original. */}
        <div className="aspect-[9/8] w-14 overflow-hidden sm:w-15.5">
          <img
            src={`${import.meta.env.BASE_URL}pet-saude.webp`}
            alt="PET-Saúde"
            width="540"
            height="540"
            className="h-auto w-full"
          />
        </div>
        {/* O arquivo original tem uma margem branca maior na base. */}
        <img
          src={`${import.meta.env.BASE_URL}prefeitura-goiania.webp`}
          alt="Prefeitura de Goiânia"
          width="900"
          height="900"
          className="-mx-1.5 -my-2 size-18.5 translate-y-1.5 sm:size-20.5 sm:translate-y-2"
        />
      </div>
      <p className="mt-3 text-xs text-neutral-600">
        Desenvolvido por <strong className="block font-semibold sm:inline">Bárbara, Jhulie, Helder e Lucas</strong>
      </p>
    </footer>
  )
}
