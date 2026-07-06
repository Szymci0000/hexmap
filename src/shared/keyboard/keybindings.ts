import { execute, redo, undo } from '@/features/commands';
import { deselectToMap } from '@/features/map/interaction/deselect-to-map';

import type { Keybinding } from './types';
import { whenNotTyping } from './when-not-typing';
import { cellFromHoverTarget, useMapHoverStore } from '@/features/map/interaction/hover-store';
import { copySelectedMapItem, isCopyableMapItem, pasteMapItemFromClipboard } from '@/features/map/clipboard/map-item-clipboard';
import { resolveMapId } from '@/features/map';
import { useItemsStore } from '@/features/items';

export const KEYBINDINGS: Keybinding[] = [
    {
        id: 'history.undo',
        chord: { mod: true, key: 'z' },
        run: () => undo(),
    },
    {
        id: 'history.redo',
        chord: { mod: true, shift: true, key: 'z' },
        run: () => redo(),
    },
    {
        id: 'map.deselect',
        chord: { key: 'escape' },
        when: whenNotTyping,
        run: () => deselectToMap(),
    },
    {
        id: 'map.copy',
        chord: { mod: true, key: 'c' },
        when: whenNotTyping,
        run: () => { copySelectedMapItem(); },
    },
    {
        id: 'map.paste',
        chord: { mod: true, key: 'v' },
        when: whenNotTyping,
        run: () => { pasteAtTargetCell(); },
    },
    {
        id: 'map.delete',
        chord: { key: 'Backspace' },
        when: whenNotTyping,
        run: () => { deleteSelectedMapItem(); },
    },
    {
        id: 'map.delete.forward',
        chord: { key: 'Delete' },
        when: whenNotTyping,
        run: () => { deleteSelectedMapItem(); },
    },
];

function pasteAtTargetCell(): void {
    const { itemsById, selectedId } = useItemsStore.getState();
    const selected = selectedId ? itemsById[selectedId] : undefined;
    const mapId = resolveMapId(itemsById, selected);
    if (!mapId) return;

    const hover = useMapHoverStore.getState().hover;
    const cell = cellFromHoverTarget(hover);
    if (!cell) return;

    pasteMapItemFromClipboard(mapId, cell);
}

function deleteSelectedMapItem(): void {
    const { selectedId, itemsById } = useItemsStore.getState();
    if (!selectedId) return;
    const item = itemsById[selectedId];
    if (!isCopyableMapItem(item)) return;
    execute({ type: 'item.delete', id: selectedId });
}