import type { Item, ItemId } from '@/features/items/types/item';

/** Walk ancestors from the selected item to find the enclosing map, if any. */
export function resolveMapId(
    itemsById: Record<ItemId, Item>,
    selected: Item | undefined,
): ItemId | undefined {
    let current: Item | undefined = selected;
    while (current) {
        if (current.kind === 'map') return current.id;
        current = current.parentId ? itemsById[current.parentId] : undefined;
    }
    return undefined;
}
