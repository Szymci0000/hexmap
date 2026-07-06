import type { ChildIdsMap, Item, ItemId } from '@/features/items/types/item';
import { ROOT_CHILDREN_KEY } from '@/features/items/types/item';

export function createId(): ItemId {
    return crypto.randomUUID();
}

export function now(): number {
    return Date.now();
}

export function parentKey(
    parentId: ItemId | null | undefined,
): ItemId | typeof ROOT_CHILDREN_KEY {
    return parentId ?? ROOT_CHILDREN_KEY;
}

/**
 * Nearest openable surface (map or note) for an item: the item itself when it is
 * a map/note, otherwise the closest map/note ancestor. Used to keep `openedId`
 * pointing at the workspace surface even when a child (hex/token) is selected.
 */
export function resolveOpenableId(
    itemsById: Record<ItemId, Item>,
    item: Item | undefined,
): ItemId | null {
    let current = item;
    while (current) {
        if (current.kind === 'map' || current.kind === 'note') return current.id;
        current = current.parentId ? itemsById[current.parentId] : undefined;
    }
    return null;
}

export function isDescendantOf(
    itemsById: Record<ItemId, Item>,
    ancestorId: ItemId,
    nodeId: ItemId,
): boolean {
    let current = itemsById[nodeId];
    while (current?.parentId) {
        if (current.parentId === ancestorId) return true;
        current = itemsById[current.parentId];
    }
    return false;
}

export function removeFromChildList(
    childIds: ChildIdsMap,
    key: ItemId | typeof ROOT_CHILDREN_KEY,
    id: ItemId,
) {
    childIds[key] = (childIds[key] ?? []).filter((childId) => childId !== id);
}

/** All descendant item ids (children, grandchildren, …), not including `itemId`. */
export function collectDescendantIds(itemId: ItemId, childIds: ChildIdsMap): ItemId[] {
    const ids: ItemId[] = [];
    const queue = [...(childIds[itemId] ?? [])];

    while (queue.length > 0) {
        const id = queue.pop()!;
        ids.push(id);
        for (const childId of childIds[id] ?? []) {
            queue.push(childId);
        }
    }

    return ids;
}

export function getDescendantItems(
    itemId: ItemId,
    itemsById: Record<ItemId, Item>,
    childIds: ChildIdsMap,
): Item[] {
    return collectDescendantIds(itemId, childIds)
        .map((id) => itemsById[id])
        .filter((item): item is Item => item != null);
}

/** Item id and all descendant ids (depth-first preorder). */
export function collectSubtreeIds(rootId: ItemId, childIds: ChildIdsMap): ItemId[] {
    return [rootId, ...collectDescendantIds(rootId, childIds)];
}

export function removeSubtree(
    itemsById: Record<ItemId, Item>,
    childIds: ChildIdsMap,
    rootId: ItemId,
) {
    const toRemove: ItemId[] = [];
    const queue = [rootId];

    while (queue.length > 0) {
        const id = queue.pop()!;
        toRemove.push(id);
        for (const childId of childIds[id] ?? []) {
            queue.push(childId);
        }
    }

    for (const id of toRemove) {
        const item = itemsById[id];
        if (item) {
            removeFromChildList(childIds, parentKey(item.parentId), id);
        }
        delete itemsById[id];
        delete childIds[id];
    }
}

export function deduplicateSiblingItems(
    itemsById: Record<ItemId, Item>,
    childIds: ChildIdsMap,
): { itemsById: Record<ItemId, Item>; childIds: ChildIdsMap; changed: boolean } {
    let changed = false;

    const nextChildIds: ChildIdsMap = Object.fromEntries(
        Object.entries(childIds).map(([key, ids]) => {
            const seen = new Set<ItemId>();
            const deduped: ItemId[] = [];

            for (const id of ids) {
                if (!itemsById[id]) {
                    changed = true;
                    continue;
                }
                if (seen.has(id)) {
                    changed = true;
                    continue;
                }
                seen.add(id);
                deduped.push(id);
            }

            if (deduped.length !== ids.length) {
                changed = true;
            }

            return [key, deduped];
        }),
    ) as ChildIdsMap;

    return { itemsById, childIds: nextChildIds, changed };
}

export function getChildItems(
    parentId: ItemId | null,
    itemsById: Record<ItemId, Item>,
    childIds: ChildIdsMap,
): Item[] {
    const key = parentKey(parentId);
    return (childIds[key] ?? [])
        .map((id) => itemsById[id])
        .filter((item): item is Item => item != null);
}