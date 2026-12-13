/** A Map-backed localStorage on a fake `window`, so lib/log.ts runs under Node. */
export function installLocalStorage() {
  const data = new Map<string, string>();
  const localStorage = {
    getItem: (k: string) => (data.has(k) ? data.get(k)! : null),
    setItem: (k: string, v: string) => void data.set(k, String(v)),
    removeItem: (k: string) => void data.delete(k),
    clear: () => data.clear(),
    key: (i: number) => [...data.keys()][i] ?? null,
    get length() {
      return data.size;
    },
  };
  (globalThis as unknown as { window: unknown }).window = { localStorage };
  return data;
}
