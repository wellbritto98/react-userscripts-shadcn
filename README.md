# react-userscripts-shadcn

Template de userscript (Tampermonkey, Violentmonkey, ScriptCat) com React 19, Vite 8, Tailwind CSS v4 e shadcn/ui.

- **HMR de verdade** com [vite-plugin-monkey](https://github.com/lisonge/vite-plugin-monkey): salvou, a página atualiza sem F5.
- **CSS isolado em Shadow DOM**, sem iframe: o Tailwind não vaza para a página e o CSS da página não entra no app. O app roda no mesmo `window` da página, então pode ler e mexer no DOM dela direto.

A versão Popgram (Popmundo + Firebase) está preservada no branch `popgram`.

## Desenvolvimento

```
cd userscript/
npm install
npm run dev
```

1. Com o `npm run dev` rodando, abra [http://localhost:5173/__vite-plugin-monkey.install.user.js](http://localhost:5173/__vite-plugin-monkey.install.user.js) e instale o script `server:React Userscript` no Violentmonkey/Tampermonkey. Instale só uma vez: ele carrega o código do servidor Vite, com HMR.
2. **Libere o acesso do site ao localhost.** Chrome, Brave e Edge (versão 142 ou mais nova) bloqueiam um site público que tenta carregar algo de `127.0.0.1`. Sem essa permissão, o app não aparece:
   - Na aba do site (ex.: Popmundo), clique no ícone à esquerda do endereço → **Configurações do site**.
   - Em **Apps no dispositivo** (nome antigo: "Acesso ao localhost" / "Acesso à rede local"), escolha **Permitir**.
   - Ou abra `brave://settings/content` (ou `chrome://settings/content`) → **Configurações adicionais de conteúdo** → **Apps no dispositivo** e adicione o site em **Permitido**, ex.: `[*.]popmundo.com`.
3. Dê F5 na página uma vez. Depois disso, salvar um arquivo atualiza a página sem F5.

Ajuste os sites em `match` no `userscript/vite.config.ts`. Ao mudar o `match` (ou outro campo do header), reinicie o `npm run dev` e reinstale o script do passo 1.

### Não apareceu?

No DevTools (F12) → **Network**, procure `__vite-plugin-monkey.entry.js`:

| O que aparece | Causa | O que fazer |
| --- | --- | --- |
| Não aparece | Script não instalado, desativado ou `match` errado | Confira o script no gerenciador e o `match` |
| "Provisional headers are shown", sem resposta | Navegador bloqueou o localhost | Passo 2 acima |
| `(failed)` / `net::ERR_CONNECTION_REFUSED` | `npm run dev` parado | Rode `npm run dev` |
| `200` | Carregou | Veja o erro na aba **Console** |

## Build

```
npm run build
```

Gera `userscript/dist/<SCRIPT_ID>.user.js` (por padrão `react-userscript.user.js`), minificado, pronto para instalar.

O Greasy Fork não aceita código minificado. Para publicar lá, gere sem minificação:

```
npm run build:greasyfork
```

## Criar um script novo a partir do template

No topo do `userscript/vite.config.ts`, troque:

```ts
const SCRIPT_ID = "meu-script";      // único, em kebab-case
const SCRIPT_NAME = "Meu Script";    // nome no gerenciador
```

O `SCRIPT_ID` vira o namespace do header, o nome do arquivo gerado, o id do elemento na página e o prefixo dos logs. Com ids diferentes, vários scripts feitos com este template rodam juntos na mesma página sem conflito. Para ids de elementos e chaves de storage do seu app, use `scopedId("nome")` de `@/script`.

Ao mudar esses valores, o gerenciador vê um script novo: reinstale o script de dev e remova o antigo. Os scripts dividem a fila de requisições do `timedFetch`, então juntos respeitam o mesmo limite do Popmundo. A posição do card (`bottom-4 right-4` no `App.tsx`) é a mesma em todos: mude num deles se forem usar juntos.

## Funções para o Popmundo

`userscript/src/popmundo/utils` traz funções auxiliares adaptadas da pasta `common/` do [Popmundo-Utils](https://github.com/ilpersi/Popmundo-Utils), de ilpersi (GPL-3.0):

```ts
import { getMyID, notifySuccess, fetchDocument, getServerLink, qsText } from "@/popmundo/utils";

notifySuccess(`Olá, personagem ${getMyID()}!`);
const doc = await fetchDocument(getServerLink("/World/Popmundo.aspx/Character"));
const nome = qsText("#ppm-content h2", doc);
```

- **Personagem:** `getMyID`, `getMyName`, `getCharacterPictureURL`, `parseCharacterGame`.
- **Jogo e servidor:** `getServerLink`, `getGameCode`, `isGreatHeist`, `getSkin`, `getPopupTheme`, `getGameLanguage`.
- **Requisições:** `timedFetch`, `fetchText`, `fetchDocument`. Use sempre essas: o Popmundo desconecta quem faz requisições demais.
- **Notificações:** `notifySuccess`, `notifyError`, `notifyNormal`, `getNotificationsText`, `fetchPageNotification`, na barra do próprio jogo.
- **Render:** `renderGameScripts(html)` troca os scripts de estrelas e barras de uma página buscada pelo HTML equivalente.
- **DOM e outros:** `qs`, `qsa`, `qsText`, `qsAttr`, `exists`, `prettyPrint`, `sleep`, `cycle`, `shuffle`.

A página **Teste das utils** do app (botão **Abrir** do card) tem um botão de teste para cada área. Detalhes e regras em `userscript/src/popmundo/utils/CLAUDE.md`.

## Páginas e navegação

O botão **Abrir** do card abre um painel com páginas, usando o React Router em modo memória (`createMemoryRouter`). A navegação acontece só dentro do app: a URL e o histórico do site não mudam, e o Voltar do navegador continua sendo do site.

- **Criar uma página:** um componente em `userscript/src/pages/`, uma entrada em `userscript/src/router/routes.tsx` (`path`, `Component`, `handle: { title }`) e um link para ela.
- **Links:** use `<AppLink to="/pagina">` (de `@/router/app-link`), não o `<Link>` do React Router. O `<Link>` gera um `href` que aponta para o site, e Ctrl+clique abriria uma página quebrada.
- **Dados do jogo:** use um `loader` na rota com `fetchDocument` (veja `userscript/src/pages/character.tsx`).
- **Rota salva:** o Popmundo recarrega a página a cada clique, então a rota atual fica salva no `sessionStorage` e o painel reabre onde estava.

## Como o isolamento funciona

- `src/main.tsx` cria um `<div>` na página, abre um shadow root nele e monta o React lá dentro.
- `import globalsStyle from "./globals.css?style"` vira um `<style>` colocado no shadow root, com HMR.
- O tema do shadcn fica em `:host` (e não em `:root`), e `:host { all: initial }` corta a herança de fonte e cor da página.
- `src/lib/register-css-properties.ts` registra no documento os `@property --tw-*` do Tailwind, que o navegador ignora dentro de shadow root. Sem isso, sombras e rings quebram.

## Cuidados

- **Portais:** Dialog, Popover, Select, DropdownMenu e Tooltip renderizam no `document.body` por padrão. Passe `container={usePortalContainer()}` (de `@/lib/shadow-root`) no `Portal` do componente. O `Dialog` em `src/components/ui/dialog.tsx` já vem ajustado.
- **rem:** o `rem` usa o `font-size` do `<html>` da página, e o Popmundo usa um valor menor que 16px, o que deixava o app miúdo. Um plugin PostCSS no `vite.config.ts` (`remToPx`) converte todo `rem` do CSS do app em `px` (1rem = 16px), no dev e no build. Em `style={{...}}` inline, use `px`.
- **CSP:** sites com Content-Security-Policy rígida podem bloquear o script de dev que vem de `localhost`. O build final não é afetado.

Veja também `SHADCN_SETUP.md`.
