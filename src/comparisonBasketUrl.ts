export const BASKET_LIMIT = 5;

export function readBasketSelection(
  search: string,
  resolveId: (value: string) => string | undefined,
  defaults: readonly string[],
): string[] {
  const params = new URLSearchParams(search);
  const explicit = params.get("cities");
  const values = explicit == null
    ? [params.get("cityA"), params.get("cityB")]
    : explicit.split(",");
  const ids = new Set<string>();
  for (const value of values) {
    if (!value?.trim()) continue;
    const id = resolveId(value);
    if (id) ids.add(id);
    if (ids.size === BASKET_LIMIT) break;
  }
  // An explicit empty selection is a real basket, not a request for defaults.
  return explicit != null || ids.size ? [...ids] : defaults.slice(0, BASKET_LIMIT);
}

export function writeBasketSelection(href: string, ids: readonly string[]): URL {
  const url = new URL(href);
  url.searchParams.delete("cityA");
  url.searchParams.delete("cityB");
  url.searchParams.set("cities", ids.slice(0, BASKET_LIMIT).join(","));
  return url;
}
