import { useItemsStore } from '@/features/items/store/items-store';
import type { ItemId } from '@/features/items/types/item';
import { ROOT_CHILDREN_KEY } from '@/features/items/types/item';

import { defineCommand } from '../define-command';

export type ItemMoveCommand = {
    type: 'item.move';
    id: ItemId;
    parentId: ItemId | null;
    index: number;
};

export type ItemMoveResult = {
    id: ItemId;
    beforeParentId: ItemId | null;
    beforeIndex: number;
};

export const itemMove = defineCommand({
    type: 'item.move',

    run(command: ItemMoveCommand): ItemMoveResult {
        const { id, parentId, index } = command;
        const state = useItemsStore.getState();
        const item = state.getItem(id);
        if (!item) {
            throw new Error(`Cannot move: item not found (${id})`);
        }

        const beforeParentKey = item.parentId ?? ROOT_CHILDREN_KEY;
        const siblings = state.childIds[beforeParentKey] ?? [];
        const beforeIndex = siblings.indexOf(id);
        const beforeParentId = item.parentId ?? null;

        state.moveItems([id], parentId, index);
        return { id, beforeParentId, beforeIndex };
    },

    undo(result: ItemMoveResult) {
        useItemsStore.getState().moveItems(
            [result.id],
            result.beforeParentId,
            result.beforeIndex,
        );
    },
});
