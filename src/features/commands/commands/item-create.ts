import { useItemsStore } from '@/features/items/store/items-store';
import type { ItemId, ItemInput } from '@/features/items/types/item';

import { defineCommand } from '../define-command';
import { buildSubtreeSnapshot } from '../helpers';
import type { DeleteItemResult } from './item-delete';

export type ItemCreateCommand = {
    type: 'item.create';
    input: ItemInput;
};

/** Snapshot at creation time so redo restores the same item id. */
export type CreateItemResult = DeleteItemResult & {
    /** Alias for `rootId` — id of the created item. */
    id: ItemId;
};

export const itemCreate = defineCommand({
    type: 'item.create',

    run(command: ItemCreateCommand): CreateItemResult {
        const id = useItemsStore.getState().createItem(command.input);
        const snapshot = buildSubtreeSnapshot(useItemsStore.getState(), id);
        return { ...snapshot, id: snapshot.rootId };
    },

    undo(result: CreateItemResult) {
        useItemsStore.getState().deleteItemSubtree(result.rootId);
    },

    redo(_command, result: CreateItemResult) {
        useItemsStore.getState().restoreDeletedSubtree(result);
    },
});
