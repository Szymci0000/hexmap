import { useEffect, useState } from 'react';

import { execute, type CreateItemResult } from '@/features/commands';
import { useItemsStore } from '@/features/items';
import { getChildItems } from '@/features/items/store/items-helpers';
import type { Item, ItemId } from '@/features/items/types/item';
import { defaultNoteContentJson } from '@/features/notes/default-content';

export function useItemNotesController(parentItemId: ItemId) {
    const itemsById = useItemsStore((s) => s.itemsById);
    const childIds = useItemsStore((s) => s.childIds);
    const notes = getChildItems(parentItemId, itemsById, childIds).filter(
        (child): child is Item & { kind: 'note' } => child.kind === 'note',
    );
    const [activeNoteId, setActiveNoteId] = useState<string | null>(null);

    useEffect(() => {
        setActiveNoteId(null);
    }, [parentItemId]);

    const selectedNoteId =
        activeNoteId && notes.some((note) => note.id === activeNoteId)
            ? activeNoteId
            : (notes[0]?.id ?? null);

    function createNote() {
        const { id } = execute({
            type: 'item.create',
            input: {
                kind: 'note',
                title: 'new note',
                parentId: parentItemId,
                content: defaultNoteContentJson('new note'),
            },
        }) as CreateItemResult;
        setActiveNoteId(id);
    }

    function expandNote(noteId: ItemId) {
        useItemsStore.getState().selectItem(noteId);
    }

    return {
        notes,
        selectedNoteId,
        setActiveNoteId,
        createNote,
        expandNote,
    };
}
