import { Expand, Plus } from 'lucide-react';

import { BlockEditor } from '@/features/notes/components/BlockEditor';
import type { ItemId } from '@/features/items/types/item';
import { Button } from '@/shared/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/shared/ui/tabs';

import { useItemNotesController } from '../hooks/useItemNotesController';
import { InspectorRow } from './InspectorRow';

type ItemNotesPanelProps = {
    parentItemId: ItemId;
};

export function ItemNotesPanel({ parentItemId }: ItemNotesPanelProps) {
    const { notes, selectedNoteId, setActiveNoteId, createNote, expandNote } =
        useItemNotesController(parentItemId);

    return (
        <InspectorRow title="Notes: ">
            <Tabs
                value={selectedNoteId}
                onValueChange={(value) => setActiveNoteId(String(value))}
            >
                <div className="no-scrollbar w-full overflow-x-auto overflow-y-hidden">
                    <TabsList variant="line" className="inline-flex w-max">
                        {notes.map((note) => (
                            <TabsTrigger key={note.id} value={note.id}>
                                {note.title}
                            </TabsTrigger>
                        ))}
                        <Button size="xs" variant="ghost" onClick={createNote}>
                            <Plus />
                            add note
                        </Button>
                    </TabsList>
                </div>

                {notes.map((note) => (
                    <TabsContent className="relative" key={note.id} value={note.id}>
                        <Button
                            onClick={() => expandNote(note.id)}
                            variant="ghost"
                            className="absolute right-0 z-1 cursor-pointer"
                        >
                            <Expand />
                        </Button>
                        <BlockEditor
                            key={note.id}
                            itemId={note.id}
                            content={note.content}
                        />
                    </TabsContent>
                ))}
            </Tabs>
        </InspectorRow>
    );
}
