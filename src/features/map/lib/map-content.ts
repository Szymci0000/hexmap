import type { MapContent } from '@/shared/types/item-content';
import { asMapContent } from '@/shared/types/item-content';
import type { Item } from '@/features/items/types/item';

export const DEFAULT_MAP_BACKGROUND = '#1e293b';

export function getMapContent(item: Item | undefined): MapContent | undefined {
    if (!item || item.kind !== 'map') return undefined;
    return asMapContent(item.content);
}

/** Resolve background for the canvas from the selected item or its ancestor maps. */
export function resolveMapBackgroundColor(
    itemsById: Record<string, Item>,
    selectedId: string | null,
): string {
    if (!selectedId) return DEFAULT_MAP_BACKGROUND;

    let current: Item | undefined = itemsById[selectedId];
    while (current) {
        const bg = getMapContent(current)?.backgroundColor;
        if (bg) return bg;
        current = current.parentId ? itemsById[current.parentId] : undefined;
    }

    return DEFAULT_MAP_BACKGROUND;
}
