# brev.ly — Web (Encurtador de Links)

Frontend SPA do encurtador de links, fiel ao layout do Figma e conectado à API
(Fastify) do diretório `../backend`.

## Stack

- **Vite** + **React** + **TypeScript**
- **Tailwind CSS v4** (mobile-first, tokens em `src/index.css`)
- **Zustand** para gerenciamento de estado (`src/store/use-links-store.ts`)
- **axios** para consumo da API (`src/lib/axios.ts`)
- **React Router DOM** para as rotas
- `react-hook-form` + `zod` (validação do formulário) e `sonner` (toasts)

## Variáveis de ambiente

Copie `.env.example` para `.env`:

```bash
cp .env.example .env
```

| Variável             | Descrição                                            | Padrão                  |
| -------------------- | ---------------------------------------------------- | ----------------------- |
| `VITE_FRONTEND_URL`  | URL base do front (monta/copia o link curto)         | `http://localhost:5173` |
| `VITE_BACKEND_URL`   | URL base da API que o axios consome                  | `http://localhost:3333` |

## Rodando

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # type-check (tsc) + build de produção
npm run preview  # serve o build
```

> Requer o **backend rodando** em `VITE_BACKEND_URL`. Para subir o backend, veja
> `../backend` (Docker Postgres + migrations + `pnpm dev`).

## Páginas

- `/` — formulário "Novo link" + listagem "Meus links" (com Baixar CSV).
- `/:shortUrl` — tela "Redirecionando...": busca a URL original na API
  (`GET /links/:shortUrl`, que incrementa o acesso) e redireciona.
- `*` — tela 404 "Link não encontrado".

## Funcionalidades atendidas

Criar link · listar todos · deletar · obter URL original pelo encurtamento ·
incrementar acessos (no redirect) · baixar CSV · empty state · estados de
carregamento e bloqueio de ações · responsivo (mobile/desktop).

> **Nota:** o backend gera o slug automaticamente, então o campo "link
> encurtado" é apenas informativo (read-only). As regras de "encurtamento
> mal formatado / já existente" dependem de um slug informado pelo usuário e
> não se aplicam nesta integração. A validação de formato é feita no link
> original (URL http/https).
