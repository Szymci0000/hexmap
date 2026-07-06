import { create } from 'zustand';

import type { ItemKind } from '@/features/items';

type DragToolsState = {
    /** Which item kinds may be dragged right now. */
    draggableKinds: Partial<Record<ItemKind, boolean>>;
    isDraggable: (kind: ItemKind) => boolean;
    setKindDraggable: (kind: ItemKind, on: boolean) => void;
    toggleKind: (kind: ItemKind) => void;
};

export const useDragToolsStore = create<DragToolsState>((set, get) => ({
    // Tokens drag by default; hexes stay put until a tool enables them.
    draggableKinds: { token: true, hex: true },
    isDraggable: (kind) => get().draggableKinds[kind] ?? false,
    setKindDraggable: (kind, on) =>
        set((s) => ({ draggableKinds: { ...s.draggableKinds, [kind]: on } })),
    toggleKind: (kind) =>
        set((s) => ({
            draggableKinds: { ...s.draggableKinds, [kind]: !(s.draggableKinds[kind] ?? false) },
        })),
}));