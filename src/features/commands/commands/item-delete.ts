import { useItemsStore } from '@/features/items/store/items-store';
import type { ChildIdsMap, Item, ItemId } from '@/features/items/types/item';
import { ROOT_CHILDREN_KEY } from '@/features/items/types/item';

import { defineCommand } from '../define-command';
import { buildSubtreeSnapshot } from '../helpers';
import { deselectToMap } from '@/features/map/interaction/deselect-to-map';

export type ItemDeleteCommand = {
    type: 'item.delete';
    id: ItemId;
};

export type DeleteItemResult = {
    rootId: ItemId;
    parentKey: ItemId | typeof ROOT_CHILDREN_KEY;
    indexInParent: number;
    itemsById: Record<ItemId, Item>;
    childIds: ChildIdsMap;
};

export const itemDelete = defineCommand({
    type: 'item.delete',

    run(command: ItemDeleteCommand): DeleteItemResult {
        const state = useItemsStore.getState();
        const snapshot = buildSubtreeSnapshot(state, command.id);
        deselectToMap();
        state.deleteItemSubtree(command.id);
        return snapshot;
    },

    undo(result: DeleteItemResult) {
        useItemsStore.getState().restoreDeletedSubtree(result);
    },
});
