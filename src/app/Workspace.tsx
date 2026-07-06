import { InspectorOpenButton, ItemInspector } from '@/features/inspector';
import { MapWorkspace } from '@/features/map';
import { NoteEditor } from '@/features/notes';
import { useItemsStore } from '@/features/items';

function useSelectedItem() {
    return useItemsStore((s) => {
        const id = s.selectedId;
        if (!id) return undefined;
        return s.itemsById[id];
    });
}

function WorkspaceBody() {
    const selectedItem = useSelectedItem();

    if (!selectedItem) {
        return <p>select item to edit</p>;
    }

    if (selectedItem.kind === 'note') {
        return <NoteEditor />;
    }

    return <MapWorkspace />;
}

export function Workspace() {
    return (
        <div className="flex h-full min-h-0 w-full overflow-hidden">
            <div className="relative flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden">
                <WorkspaceBody />
                <div className="absolute bottom-4 right-4 z-10">
                    <InspectorOpenButton />
                </div>
            </div>
            <ItemInspector />
        </div>
    );
}
