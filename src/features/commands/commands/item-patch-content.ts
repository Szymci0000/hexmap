import { useItemsStore } from '@/features/items/store/items-store';
import type { ItemId } from '@/features/items/types/item';

import { defineCommand } from '../define-command';
import { mergeItemContent } from '../helpers';

export type ItemPatchContentCommand = {
    type: 'item.patchContent';
    id: ItemId;
    patch: Record<string, unknown>;
};

export type PatchItemContentResult = {
    id: ItemId;
    before: unknown | undefined;
    patch: Record<string, unknown>;
};

export const itemPatchContent = defineCommand({
    type: 'item.patchContent',

    run(command: ItemPatchContentCommand): PatchItemContentResult {
        const { id, patch } = command;
        const item = useItemsStore.getState().getItem(id);
        if (!item) throw new Error(`Cannot patch content: item not found (${id})`);
        if (item.kind === 'note') {
            throw new Error(
                `Used item.patchContent on note (${item.id} ${item.title}); use note.updateContent instead`,
            );
        }

        const before = item.content;
        const content = mergeItemContent(item.content, patch);
        useItemsStore.getState().updateItem(id, { content });

        return { id, before, patch };
    },

    undo(result: PatchItemContentResult) {
        useItemsStore.getState().updateItem(result.id, { content: result.before });
    },
    coalesceHistory(top, next, withinCoalesceWindow) {
        if (
            next.command.type !== 'item.patchContent' ||
            top.command.type !== 'item.patchContent' ||
            top.command.id !== next.command.id ||
            !withinCoalesceWindow
        ) {
            return false;
        }
        // Only merge edits to the same field(s), so distinct edits stay separate undo steps.
        const topKeys = Object.keys(top.command.patch).sort().join(',');
        const nextKeys = Object.keys(next.command.patch).sort().join(',');
        if (topKeys !== nextKeys) return false;

        top.command = {
            ...top.command,
            patch: { ...top.command.patch, ...next.command.patch },
        };
        (top.result as PatchItemContentResult).patch = {
            ...(top.result as PatchItemContentResult).patch,
            ...next.command.patch,
        };
        return true;
    },
});
