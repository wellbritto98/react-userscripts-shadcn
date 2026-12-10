import { createContext, useContext } from "react";

const ShadowRootContext = createContext<ShadowRoot | null>(null);

export const ShadowRootProvider = ShadowRootContext.Provider;

/**
 * Shadow root onde o app foi montado.
 *
 * Use como `container` dos portais do Radix/shadcn (Dialog, Popover, Select,
 * DropdownMenu, Tooltip...). Sem isso o portal vai para o `document.body`,
 * fica fora do shadow root e perde o CSS do Tailwind.
 *
 * @example
 * const shadowRoot = useShadowRoot();
 * <DialogPrimitive.Portal container={shadowRoot}>...</DialogPrimitive.Portal>
 */
export function useShadowRoot(): ShadowRoot {
  const shadowRoot = useContext(ShadowRootContext);
  if (!shadowRoot) {
    throw new Error("useShadowRoot precisa estar dentro de <ShadowRootProvider>");
  }
  return shadowRoot;
}
