# shadcn/ui neste template

- `userscript/components.json`: config do shadcn (estilo new-york, prefixo Tailwind `ppm`).
- O prefixo `ppm:` nas classes evita conflito com o CSS da página hospedeira.
- Adicionar componente: `cd userscript && npx shadcn@latest add <componente>`.
- `src/globals.css` define o tema; o build gera `src/App.css` via Tailwind CLI.
