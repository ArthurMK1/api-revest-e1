# Project memory

## Product intent & audience

- **REVEST** — front-end em português (pt-BR) para consumir uma API REST de catálogo de roupas já publicada: `https://api-revest-e1.onrender.com` (base configurável via `VITE_API_URL`).
- Público: usuários que navegam pelo catálogo (busca/lista/detalhes) e usuários autenticados que gerenciam o acervo (criar, editar, excluir peças).
- Stack: React + Vite + Tailwind CSS, com TypeScript no front-end.

## Brand personality & voice

- Sofisticação contida, leveza, foco total no produto. Tom editorial de moda, minimalista.
- Textos da interface em português, discretos e elegantes.

## Visual design & UX direction

- Estilo editorial minimalista: branco, cinzas suaves, preto profundo; fotos de estúdio em tons neutros como destaque cromático.
- Tipografia: serifada Fraunces (títulos) + Inter (texto).
- Layout: amplo espaço em branco, seções bem delimitadas — hero com foto, faixa escura de marcas, grade de produtos responsiva (1 col mobile / 2 tablet / 3–4 desktop).
- Cards de altura padronizada: `flex flex-col h-full`, botões alinhados na base via `mt-auto`; imagens em proporção fixa (`aspect-[3/4]` adotado), `overflow-hidden`, `w-full h-full object-cover object-center`, `loading="lazy"`.
- Fallback de imagem automático (com cache em `localStorage`) quando o campo está vazio ou a imagem falha no carregamento (`onError`).
- Padrões de UX: skeleton loaders animados; timeout de 60s com mensagem explicativa para o cold start do Render; botões desabilitados durante envio (`isSubmitting`); toasts discretos de sucesso/erro (detalhes apenas no `console.error`); empty states amigáveis com ação para limpar filtros; modal de confirmação antes de exclusões.

## Decisions, constraints & rationale

- Comunicação HTTP centralizada em `src/services/api.ts` (axios + interceptores), sem fetch/axios nos componentes; serviços por domínio (`authService`, `itemsService`).
- Interceptor: injeta `Authorization: Bearer <token>` quando autenticado; normaliza erros HTTP (400/401/403/404/500) extraindo a mensagem do backend; em 401, limpa o token salvo e redireciona ao login.
- Timeout de 60s no axios para tolerar o cold start do Render.
- Rotas da API em uso: `POST /register`, `POST /login`, `GET /roupas`, `GET /roupas/busca`, `GET/PUT/PATCH/DELETE /roupas/:id`, `POST /roupas` (escritas protegidas por authMiddleware com validadores no backend).
- Formulário espelha as regras de validação do backend (nome ≥ 4 caracteres, tamanho ≤ 3, preço positivo, URL válida).
- Token JWT de sessão mantido em armazenamento no cliente — manter referências ao mecanismo de storage, nunca persistir valores de token no código/memória.
- Build de produção e verificação de tipos do front-end passam sem erros; telas do front-end excluídas da compilação TypeScript do backend.
- Backend tem erro de build pré-existente (variável `POSTGRES_URL` ausente no config do Prisma) — não relacionado ao front-end.

## Open questions & assumptions

- Interface ainda não visualizada em navegador; confirmar aparência e comportamento no preview com o usuário.
- Campo de imagem do modelo de roupa presumido como URL de capa; confirmar nome real do campo na API.
- Cor de destaque principal não definida pelo usuário (placeholder no pedido); paleta neutra adotada por padrão — confirmar se deseja um accent.
- Confirmar se `GET /roupas/busca` aceita filtros adicionais além de nome/categoria.
- Definir comportamento de refresh/revalidação de token, se o backend vier a suportar.