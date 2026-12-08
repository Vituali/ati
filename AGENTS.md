# ATI — Guia para agentes

## Estrutura real

O fluxo ativo usa somente `Extension/` + `Frontend/`, este último publicado no GitHub Pages. Não é um workspace npm: os dois pacotes têm `package.json` e lockfile próprios. Use os scripts da raiz ou `npm ... --prefix <pacote>`.

| Diretório | Responsabilidade e entradas |
| --- | --- |
| `Extension/` | Extensão Chrome MV3. Entradas declaradas em `src/manifest.ts`: service worker em `src/background/index.ts`, ChatMix em `src/contentScript/chatmix/index.ts`, SGP em `src/contentScript/sgp/fillForm.tsx` e ponte SSO em `src/contentScript/sso/bridge.ts`. |
| `Frontend/` | SPA React + PWA. Entradas `src/main.tsx` e `src/App.tsx`; Firebase Web SDK, CSS vanilla e navegação própria por seções (sem React Router). |

`Backend/` pertence a outro projeto e não faz parte do fluxo atual; ignore seus scripts, schema e documentação ao trabalhar neste ecossistema. `README.md` e `.cursorrules` ainda usam os nomes antigos `Extensão/` e `Site/`; os diretórios reais são `Extension/` e `Frontend/`. `htmlusados/` é material antigo ignorado pelo Git.

## Comandos (na raiz)

| Comando | Efeito |
| --- | --- |
| `npm run install:all` | Instala as dependências de Extension e Frontend. |
| `npm run dev:site` | Vite dev server do Frontend com `--host`. |
| `npm run dev:extension` | `vite build --watch`; gera `Extension/build/`, não abre dev server. |
| `npm run dev:extension:prod` | Watch no modo `dev_prod`. |
| `npm run build:extension` | Limpa, executa `tsc` e gera `Extension/build/`. |
| `npm run build:site` | Limpa e gera `Frontend/build/`; copia `index.html` para `404.html` para o SPA no GitHub Pages. |
| `npm run build` / `npm run lint` | Build/lint dos dois pacotes ativos. |
| `npm run lint:extension` / `npm run lint:site` | Verificação focada por pacote. |
| `npm run zip:extension` | Build e ZIP da extensão. |
| `npm run deploy` | Build e publicação do Frontend via `gh-pages`; base `/ati/`. |

Não há runner nem script de testes; não presuma que `npm test` existe. A CI (`.github/workflows/ci.yml`) só instala, faz lint e build de Extension + Frontend. O build da extensão já faz typecheck; o do Frontend não. Para checar TS do Frontend, execute `cd Frontend && npx tsc --noEmit`. `npx knip` na raiz usa `knip.json` para dead code, mas não faz parte da CI.

## Extensão: restrições que evitam regressões

- Não importe Firebase Web SDK no service worker (`src/background/**`); use REST com `fetch`. O SDK nesse contexto causa loops/falhas do worker.
- Ações de rede SGP e `chrome.tabs` ficam no background (`src/background/sgp/**`); content scripts enviam mensagens via `chrome.runtime`, como em `contentScript/sgp/actions.ts`.
- Após build/watch, carregue ou recarregue `Extension/build/` em `chrome://extensions`. Builds de produção removem `console`/`debugger`; use o modo development para depurar logs.
- Os SGPs não compartilham todas as rotas: o autocomplete é `/public/autocomplete/ClienteAutocomplete` no antigo e `/admin/autocomplete/ClienteAutocomplete` no novo. Reutilize o fallback em `background/sgp/search.ts`; um 404 de rota não significa sessão expirada. Detalhes em `docs/ERROS_COMUNS.md`.
- A ponte SSO só é injetada nas origens declaradas em `src/manifest.ts`; ao testar localmente, não presuma que o content script será injetado no `localhost`.

## Ambiente e deploy

- Extension e Frontend usam `envDir: '../'`: ambos leem o **`.env` da raiz**, cujo modelo é `.env.example`. Não siga a instrução antiga do README de criar envs separados nesses pacotes.
- A CI monta esse `.env` a partir dos secrets do GitHub antes dos builds.
- O Frontend é publicado sob `/ati/`; preserve `base`, `scope` e `start_url` ao mexer em rotas/PWA.

## Convenções do repositório

- Comunicação, comentários e textos de UI em pt-BR.
- Frontend: CSS vanilla por componente/página, sem Tailwind; use `lucide-react`, não emojis na UI.
- TypeScript é estrito e `noUnusedLocals`/`noUnusedParameters` estão ativos em Extension e Frontend. Prefixe parâmetros intencionalmente não usados com `_`.
- Não use chaves dinâmicas não validadas vindas do usuário para acessar objetos; prefira allowlist/`switch` ou helpers de `permissions.ts`. Em scripts de arquivos, selecione caminhos absolutos fixos em vez de montar paths com input externo.
- Evite novo `innerHTML` na extensão, especialmente com dados do ChatMix/SGP; prefira `textContent`/DOM seguro. Há usos legados, então não os trate como padrão para código novo.
- Prettier: aspas simples, sem ponto e vírgula, trailing commas, `printWidth: 1000`, LF. `npm run format` reescreve arquivos nos dois pacotes; use formatação direcionada para evitar diffs amplos.
- Registre bugs resolvidos e convenções novas em `docs/ERROS_COMUNS.md`. Schema de referência: `docs/FIREBASE_SCHEMA.md`.
