import { useItemsStore } from '@/features/items/store/items-store';
import type { Item, ItemId } from '@/features/items/types/item';

import { defineCommand } from '../define-command';

export type ItemUpdateCommand = {
    type: 'item.update';
    id: ItemId;
    patch: Partial<Pick<Item, 'title' | 'kind' | 'content'>>;
};

export type UpdateItemResult = {
    id: ItemId;
    before: Partial<Pick<Item, 'title' | 'kind' | 'content'>>;
};

export const itemUpdate = defineCommand({
    type: 'item.update',

    run(command: ItemUpdateCommand): UpdateItemResult {
        const { id, patch } = command;
        const item = useItemsStore.getState().getItem(id);
        if (!item) throw new Error(`Cannot update: item not found (${id})`);

        const before: UpdateItemResult['before'] = {};
        if ('title' in patch && patch.title !== undefined) {
            before.title = item.title;
        }
        if ('kind' in patch && patch.kind !== undefined) {
            before.kind = item.kind;
        }
        if ('content' in patch && patch.content !== undefined) {
            before.content = item.content;
        }

        useItemsStore.getState().updateItem(id, patch);
        return { id, before };
    },

    undo(result: UpdateItemResult) {
        useItemsStore.getState().updateItem(result.id, result.before);
    },
});
