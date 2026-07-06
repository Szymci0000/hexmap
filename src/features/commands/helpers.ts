import { useItemsStore } from '@/features/items/store/items-store';
import { collectSubtreeIds } from '@/features/items/store/items-helpers';
import type { ChildIdsMap, Item, ItemId } from '@/features/items/types/item';
import { ROOT_CHILDREN_KEY } from '@/features/items/types/item';

export function asContentRecord(content: unknown): Record<string, unknown> {
    if (!content || typeof content !== 'object' || Array.isArray(content)) {
        return {};
    }
    return { ...(content as Record<string, unknown>) };
}

export function mergeItemContent(
    content: unknown,
    patch: Record<string, unknown>,
): Record<string, unknown> {
    return { ...asContentRecord(content), ...patch };
}

export function buildSubtreeSnapshot(
    state: ReturnType<typeof useItemsStore.getState>,
    rootId: ItemId,
) {
    const root = state.getItem(rootId);
    if (!root) {
        throw new Error(`Cannot delete: item not found (${rootId})`);
    }

    const parentKey = root.parentId ?? ROOT_CHILDREN_KEY;
    const siblings = state.childIds[parentKey] ?? [];
    const indexInParent = siblings.indexOf(rootId);

    const subtreeIds = collectSubtreeIds(rootId, state.childIds);
    const itemsById: Record<ItemId, Item> = {};
    const childIds: ChildIdsMap = {};

    for (const id of subtreeIds) {
        const item = state.itemsById[id];
        if (item) itemsById[id] = item;
        if (state.childIds[id]) {
            childIds[id] = [...state.childIds[id]];
        }
    }

    return { rootId, parentKey, indexInParent, itemsById, childIds };
}
