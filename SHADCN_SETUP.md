# shadcn/ui neste template

- `userscript/components.json`: config do shadcn (estilo new-york, sem prefixo).
- Adicionar componente: `cd userscript && npx shadcn@latest add <componente>`.
- `src/globals.css` define o tema em `:host`, pois o app vive num shadow root.
- Componentes com portal (Dialog, Popover, Select, DropdownMenu, Tooltip, Sheet...): passe `container={useShadowRoot()}` no `Portal`.

```tsx
import { useShadowRoot } from "@/lib/shadow-root";

function DialogPortal(props: React.ComponentProps<typeof DialogPrimitive.Portal>) {
  const container = useShadowRoot();
  return <DialogPrimitive.Portal container={container} {...props} />;
}
```
