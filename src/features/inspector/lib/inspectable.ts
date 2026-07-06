import type { Item, ItemKind } from '@/features/items/types/item';

export const INSPECTABLE_KINDS = ['map', 'hex', 'token'] as const satisfies readonly ItemKind[];

export type InspectableKind = (typeof INSPECTABLE_KINDS)[number];

export function isInspectableKind(kind: ItemKind): kind is InspectableKind {
    return (INSPECTABLE_KINDS as readonly ItemKind[]).includes(kind);
}

export function isInspectableItem(item: Item | undefined): item is Item & { kind: InspectableKind } {
    return item !== undefined && isInspectableKind(item.kind);
}

export function inspectableKindLabel(kind: InspectableKind): string {
    switch (kind) {
        case 'map':
            return 'Map';
        case 'hex':
            return 'Hex';
        case 'token':
            return 'Token';
    }
}
