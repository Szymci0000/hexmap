import { useItemsStore, type Item } from '@/features/items';
import { inspectableKindLabel, isInspectableItem, type InspectableKind } from '@/features/inspector';
import { OpenInspectorButton } from './OpenInspectorButton';
import { InspectorSidebar } from './InspectorSidebar';
import { InspectorHeader } from './InspectorHeader';
import { Separator } from '@/shared/ui/separator';
import { HexInspectorContent } from './HexInspectorContent';
import { MapInspectorContent } from './MapInspectorContent';
import { TokenInspectorContent } from './TokenInspectorContent';

export function InspectorOpenButton() {
    const selectedItem = useItemsStore((s) => {
        const id = s.selectedId;
        if (!id) return undefined;
        return s.itemsById[id];
    });

    if (!isInspectableItem(selectedItem)) {
        return null;
    }

    const kindLabel = inspectableKindLabel(selectedItem.kind);

    return (
        <OpenInspectorButton itemId={selectedItem.id}>
            edit {kindLabel.toLowerCase()}
        </OpenInspectorButton>
    );
}

export function ItemInspector() {
    const selectedItem = useItemsStore((s) => {
        const id = s.selectedId;
        if (!id) return undefined;
        return s.itemsById[id];
    });

    if (!isInspectableItem(selectedItem)) {
        return null;
    }

    return (
        <InspectorSidebar>
            <InspectorHeader kind={selectedItem.kind} title={selectedItem.title} />
            <Separator />
            <InspectorContent item={selectedItem} ></InspectorContent>

        </InspectorSidebar>
    );
}

function InspectorContent({ item }: { item: Item & { kind: InspectableKind } }) {
    switch (item.kind) {
        case 'hex':
            return <HexInspectorContent item={item} />;
        case 'map':
            return <MapInspectorContent item={item} />;
        case 'token':
            return <TokenInspectorContent item={item} />;
    }
}
