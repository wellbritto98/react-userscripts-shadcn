/**
 * console.log com prefixo para identificar o userscript.
 */
export function log(...args: unknown[]) {
  console.log("%cUserscript (React Mode):", "color: purple; font-weight: bold", ...args);
}
