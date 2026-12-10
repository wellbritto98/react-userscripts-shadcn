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

Abra o endereço que o Vite mostra no terminal (`http://localhost:5173/`) e instale o script `server:React Userscript` no gerenciador. Instale só uma vez: ele carrega o código do servidor Vite, com HMR.

Ajuste os sites em `match` no `userscript/vite.config.ts`.

## Build

```
npm run build
```

Gera `userscript/dist/react-userscript.user.js`, pronto para instalar ou publicar.

## Como o isolamento funciona

- `src/main.tsx` cria um `<div>` na página, abre um shadow root nele e monta o React lá dentro.
- `import globalsStyle from "./globals.css?style"` vira um `<style>` colocado no shadow root, com HMR.
- O tema do shadcn fica em `:host` (e não em `:root`), e `:host { all: initial }` corta a herança de fonte e cor da página.
- `src/lib/register-css-properties.ts` registra no documento os `@property --tw-*` do Tailwind, que o navegador ignora dentro de shadow root. Sem isso, sombras e rings quebram.

## Cuidados

- **Portais:** Dialog, Popover, Select, DropdownMenu e Tooltip renderizam no `document.body` por padrão. Passe `container={useShadowRoot()}` (de `@/lib/shadow-root`) no `Portal` do componente.
- **rem:** o `rem` usa o `font-size` do `<html>` da página. Se o site mudar esse valor, os tamanhos do Tailwind mudam junto.
- **CSP:** sites com Content-Security-Policy rígida podem bloquear o script de dev que vem de `localhost`. O build final não é afetado.

Veja também `SHADCN_SETUP.md`.
