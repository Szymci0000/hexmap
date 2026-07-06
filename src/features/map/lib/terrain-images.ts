// Vite scans this folder at build time and gives each file its final URL.
const modules = import.meta.glob('/src/assets/terrain/**/*.{png,jpg,jpeg,webp}', {
    eager: true,
    query: '?url',
    import: 'default',
});

export type TerrainImage = {
    id: string;   // stable key, e.g. "grass.png"
    name: string; // display name, e.g. "grass"
    url: string;  // what we store in HexContent.image
};

export type TerrainImageCategory = {
    id: string;
    name: string;
    images: TerrainImage[];
};

const TERRAIN_PREFIX = '/src/assets/terrain/';

function parseTerrainPath(path: string): { categoryId: string; file: string } {
    const relative = path.startsWith(TERRAIN_PREFIX)
        ? path.slice(TERRAIN_PREFIX.length)
        : path;
    const slash = relative.indexOf('/');

    if (slash === -1) {
        return { categoryId: '__root__', file: relative };
    }

    return {
        categoryId: relative.slice(0, slash),
        file: relative.slice(slash + 1),
    };
}

function toTerrainImage(file: string, url: string): TerrainImage {
    const basename = file.split('/').pop() ?? file;
    return {
        id: basename,
        name: basename.replace(/\.[^.]+$/, ''),
        url,
    };
}

const categoryMap = new Map<string, TerrainImage[]>();

for (const [path, url] of Object.entries(modules)) {
    const { categoryId, file } = parseTerrainPath(path);
    const images = categoryMap.get(categoryId) ?? [];
    images.push(toTerrainImage(file, url as string));
    categoryMap.set(categoryId, images);
}

export const terrainImageCategories: TerrainImageCategory[] = Array.from(categoryMap.entries())
    .map(([id, images]) => ({
        id,
        name: id === '__root__' ? 'General' : id,
        images: images.sort((a, b) => a.name.localeCompare(b.name)),
    }))
    .sort((a, b) => {
        if (a.id === '__root__') return -1;
        if (b.id === '__root__') return 1;
        return a.name.localeCompare(b.name);
    });

/** Flat list — useful for lookups (e.g. seed data resolving filename → url). */
export const terrainImages: TerrainImage[] = terrainImageCategories.flatMap(
    (category) => category.images,
);