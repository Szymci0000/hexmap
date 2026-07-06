const COLLECTIONS_URL = "https://api.iconify.design/collections";

export type IconSet = {
  prefix: string;
  name: string;
  total: number;
  category?: string;
};

export async function fetchIconSets(signal?: AbortSignal): Promise<IconSet[]> {
  const res = await fetch(COLLECTIONS_URL, { signal });
  if (!res.ok) throw new Error(`Failed to load icon sets: ${res.status}`);

  const data = (await res.json()) as Record<
    string,
    { name: string; total: number; category?: string }
  >;

  return Object.entries(data)
    .map(([prefix, info]) => ({
      prefix,
      name: info.name,
      total: info.total,
      category: info.category,
    }))
    .sort((a, b) => a.name.localeCompare(b.name));
}


const COLLECTION_URL = "https://api.iconify.design/collection";

type CollectionResponse = {
  uncategorized?: string[];
  categories?: Record<string, string[]>;
};

export async function fetchSetIcons(
  prefix: string,
  signal?: AbortSignal,
): Promise<string[]> {
  const res = await fetch(
    `${COLLECTION_URL}?prefix=${encodeURIComponent(prefix)}`,
    { signal },
  );
  if (!res.ok) throw new Error(`Failed to load set "${prefix}": ${res.status}`);

  const data = (await res.json()) as CollectionResponse;

  const names = new Set<string>();
  data.uncategorized?.forEach((n) => names.add(n));
  if (data.categories) {
    for (const list of Object.values(data.categories)) {
      list.forEach((n) => names.add(n));
    }
  }

  // Prepend the prefix so each entry is a usable "prefix:name" string.
  return Array.from(names, (name) => `${prefix}:${name}`);
}