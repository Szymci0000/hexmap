import { useItemsStore } from '@/features/items';
import { useInspectorStore } from '@/features/inspector';

/** Same as left-clicking empty viewport space: close inspector, select the open map. */
export function deselectToMap(): void {
    const { openedId } = useItemsStore.getState();
    if (!openedId) return;

    useInspectorStore.getState().closeInspector();
    useItemsStore.getState().selectItem(openedId);
}
