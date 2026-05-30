export function NotFoundPage() {
  return (
    <div className="flex min-h-full items-center justify-center px-3 py-8">
      <div className="flex w-full max-w-xl flex-col items-center gap-6 rounded-lg bg-gray-100 px-5 py-12 text-center md:px-12">
        <span
          className="font-display text-7xl font-bold leading-none text-blue-base md:text-8xl"
          style={{ textShadow: '3px 0 #b12c4d, -3px 0 #2c46b1' }}
        >
          404
        </span>

        <h1 className="text-2xl font-bold text-gray-600">Link não encontrado</h1>

        <p className="max-w-md text-sm text-gray-500">
          O link que você está tentando acessar não existe, foi removido ou é uma
          URL inválida. Saiba mais em{' '}
          <a href="/" className="text-blue-base hover:underline">
            brev.ly
          </a>
          .
        </p>
      </div>
    </div>
  )
}
