/**
 * Requisições ao servidor do Popmundo com intervalo mínimo e cache.
 *
 * O Popmundo limita o número de requisições e desconecta quem passa do limite.
 * Toda requisição do script deve passar por `timedFetch` (ou `fetchText`/`fetchDocument`),
 * que enfileira as chamadas, espera `delay` ms entre uma e outra e guarda as respostas em cache.
 *
 * Adaptado de Popmundo-Utils (https://github.com/ilpersi/Popmundo-Utils),
 * common/utils.js (classe TimedFetch), de ilpersi, sob GPL-3.0.
 */

import { sleep } from "./misc";

export class TimedFetch {
  /** Intervalo mínimo entre o fim de uma requisição e o início da próxima, em ms. */
  delay = 750;

  #lastCall = 0;
  #queue: Promise<unknown> = Promise.resolve();
  #cache = new Map<string, string>();

  /**
   * Faz a requisição e devolve o corpo como texto. Rejeita se o status não for 2xx.
   *
   * As chamadas rodam uma de cada vez, na ordem em que foram feitas.
   *
   * @param useCache Lê e grava o cache em memória (chave: método + URL). Use `false` para
   *   ações, envio de formulários e qualquer coisa que precise de resposta nova.
   */
  fetch(resource: string | URL, options: RequestInit = {}, useCache = true): Promise<string> {
    const key = `${(options.method ?? "GET").toUpperCase()}:${resource.toString()}`;
    const cached = useCache ? this.#cache.get(key) : undefined;
    if (cached !== undefined) return Promise.resolve(cached);

    const run = async (): Promise<string> => {
      // Uma chamada anterior na fila pode ter buscado a mesma URL.
      const cachedNow = useCache ? this.#cache.get(key) : undefined;
      if (cachedNow !== undefined) return cachedNow;

      const wait = this.delay - (Date.now() - this.#lastCall);
      if (wait > 0) await sleep(wait);

      try {
        const response = await fetch(resource, options);
        if (!response.ok) throw new Error(`Bad response status: ${response.status}`);
        const text = await response.text();
        if (useCache) this.#cache.set(key, text);
        return text;
      } finally {
        this.#lastCall = Date.now();
      }
    };

    const result = this.#queue.then(run, run);
    this.#queue = result.catch(() => undefined);
    return result;
  }

  /** Esvazia o cache inteiro, ou só a entrada de uma URL (GET por padrão). */
  clearCache(resource?: string | URL, method = "GET"): void {
    if (resource === undefined) this.#cache.clear();
    else this.#cache.delete(`${method.toUpperCase()}:${resource.toString()}`);
  }

  get cacheSize(): number {
    return this.#cache.size;
  }
}

/** Instância única, compartilhada por todo o script. */
export const timedFetch = new TimedFetch();

/** Busca uma URL pela fila do `timedFetch` e devolve o HTML como texto. */
export function fetchText(resource: string | URL, options?: RequestInit, useCache = true): Promise<string> {
  return timedFetch.fetch(resource, options, useCache);
}

/** Transforma HTML em um `Document` (sem executar scripts nem carregar imagens). */
export function parseHtml(html: string): Document {
  return new DOMParser().parseFromString(html, "text/html");
}

/**
 * Busca uma página do jogo e devolve um `Document` pronto para `qs`/`qsa`.
 *
 * @example
 * const doc = await fetchDocument(getServerLink("/World/Popmundo.aspx/Character"));
 * const name = qsText("h2", doc);
 */
export async function fetchDocument(resource: string | URL, options?: RequestInit, useCache = true): Promise<Document> {
  return parseHtml(await fetchText(resource, options, useCache));
}
