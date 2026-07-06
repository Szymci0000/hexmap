import { useItemsStore } from '@/features/items';
import { BlockEditor } from '@/features/notes/components/BlockEditor';

export function NoteEditor() {
    const selectedItem = useItemsStore((s) => {
        const id = s.selectedId;
        if (!id) return undefined;
        const item = s.itemsById[id];
        if (!item || item.kind !== 'note') return undefined;
        return item;
    });

    if (!selectedItem) {
        return (
            <p className="p-6 text-sm text-muted-foreground">Select a note to edit.</p>
        );
    }

    return (
        <div className="h-full min-h-0 w-full overflow-auto bg-background">
            <main className="mx-auto w-full max-w-2xl p-6">
                <BlockEditor
                    key={selectedItem.id}
                    itemId={selectedItem.id}
                    content={selectedItem.content}
                />
            </main>
        </div>
    );
}
