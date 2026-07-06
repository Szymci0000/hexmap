import { ItemKindIcon } from '@/features/items';

import { inspectableKindLabel, type InspectableKind } from '../lib/inspectable';

export function InspectorHeader({ kind, title }: { kind: InspectableKind; title: string }) {
    const kindLabel = inspectableKindLabel(kind);

    return (
        <div className="flex flex-col gap-0.5 p-4 pr-12">
            <h2 className="flex items-center gap-1 font-heading text-base font-medium text-foreground">
                <ItemKindIcon kind={kind} className="size-4" />
                {kindLabel} {title}
            </h2>
            <p className="text-sm text-muted-foreground">
                Edit {kindLabel.toLowerCase()} options for the selected item.
            </p>
        </div>
    );
}