import { useItemsStore } from '@/features/items/store/items-store';
import type { ItemId } from '@/features/items/types/item';

import { defineCommand } from '../define-command';

export type NoteUpdateContentCommand = {
    type: 'note.updateContent';
    id: ItemId;
    content: unknown;
};

export type UpdateNoteContentResult = {
    id: ItemId;
    before: unknown | undefined;
    after: unknown;
};

export const noteUpdateContent = defineCommand({
    type: 'note.updateContent',

    run(command: NoteUpdateContentCommand): UpdateNoteContentResult {
        const { id, content } = command;
        const item = useItemsStore.getState().getItem(id);
        if (!item) throw new Error(`Cannot update content: item not found (${id})`);
        if (item.kind !== 'note') {
            throw new Error(
                `Used note.updateContent on ${item.kind} of item (${item.id} ${item.title})`,
            );
        }

        const before = item.content;
        useItemsStore.getState().updateItem(id, { content });

        return { id, before, after: content };
    },

    undo(result: UpdateNoteContentResult) {
        useItemsStore.getState().updateItem(result.id, { content: result.before });
    },

    coalesceHistory(top, next, withinCoalesceWindow) {
        if (
            next.command.type !== 'note.updateContent' ||
            top.command.type !== 'note.updateContent' ||
            top.command.id !== next.command.id ||
            !withinCoalesceWindow
        ) {
            return false;
        }

        top.command = {
            ...top.command,
            content: next.command.content,
        };
        (top.result as UpdateNoteContentResult).after = (
            next.result as UpdateNoteContentResult
        ).after;
        return true;
    },
});
