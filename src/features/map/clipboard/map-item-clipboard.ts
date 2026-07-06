import { execute, type CreateItemResult } from '@/features/commands';
import type { Item, ItemId, ItemInput } from '@/features/items';
import { getDescendantItems, useItemsStore } from '@/features/items';
import { asHexContent, asTokenContent } from '@/shared/types/item-content';

import { useMapClipboardStore } from './clipboard-store';
import type { MapItemClipboardPayload } from './types';

const COPYABLE_KINDS = new Set(['hex', 'token']);

export function isCopyableMapItem(item: Item | undefined): item is Item & {
    kind: 'hex' | 'token';
} {
    return !!item && COPYABLE_KINDS.has(item.kind);
}

/** Build a clipboard snapshot from a live item. */
export function copyMapItemToClipboard(item: Item): void {
    if (!isCopyableMapItem(item)) return;

    const content =
        item.kind === 'hex'
            ? asHexContent(item.content)
            : asTokenContent(item.content);

    const payload: MapItemClipboardPayload = {
        kind: item.kind,
        title: item.title,
        content: { ...content },
        sourceCell: { q: content.q, r: content.r },
    };

    useMapClipboardStore.getState().setPayload(payload);
}

/** Paste clipboard at `targetCell` on `mapId`. Returns the new item id, or null. */
export function pasteMapItemFromClipboard(
    mapId: ItemId,
    targetCell: { q: number; r: number },
): ItemId | null {
    const payload = useMapClipboardStore.getState().payload;
    if (!payload) return null;

    const input: ItemInput = {
        kind: payload.kind,
        title: payload.title,
        parentId: mapId,
        content: {
            ...payload.content,
            q: targetCell.q,
            r: targetCell.r,
        },
    };
    if (!canPasteMapItemAtCell(mapId, targetCell, payload)) return null;

    const { id } = execute({ type: 'item.create', input }) as CreateItemResult;
    useItemsStore.getState().selectItem(id);
    return id;
}

/** Convenience: copy the currently selected hex/token, if any. */
export function copySelectedMapItem(): boolean {
    const selectedId = useItemsStore.getState().selectedId;
    if (!selectedId) return false;
    const item = useItemsStore.getState().itemsById[selectedId];
    if (!isCopyableMapItem(item)) return false;
    copyMapItemToClipboard(item);
    return true;
}


function cellHasHex(
    mapId: ItemId,
    cell: { q: number; r: number },
): boolean {
    const { itemsById, childIds } = useItemsStore.getState();
    const descendants = getDescendantItems(mapId, itemsById, childIds);
    return descendants.some((item) => {
        if (item.kind !== 'hex') return false;
        const { q, r } = asHexContent(item.content);
        return q === cell.q && r === cell.r;
    });
}
export function canPasteMapItemAtCell(
    mapId: ItemId,
    cell: { q: number; r: number },
    payload: MapItemClipboardPayload | null = useMapClipboardStore.getState().payload,
): boolean {
    if (!payload) return false;
    if (payload.kind === 'token') return true;
    return !cellHasHex(mapId, cell);
}