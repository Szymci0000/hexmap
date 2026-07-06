const SEARCH_URL = "https://api.iconify.design/search";

export async function searchIcons(
  query: string,
  limit = 64,
  signal?: AbortSignal,
  prefix?: string,
): Promise<string[]> {
  const trimmed = query.trim();
  if (!trimmed) return [];

  let url = `${SEARCH_URL}?query=${encodeURIComponent(trimmed)}&limit=${limit}`;
  if (prefix) url += `&prefix=${encodeURIComponent(prefix)}`;

  const res = await fetch(url, { signal });
  if (!res.ok) throw new Error(`Icon search failed: ${res.status}`);

  const data = (await res.json()) as { icons?: string[] };
  return data.icons ?? [];
}