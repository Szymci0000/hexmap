import { create } from 'zustand';

import type { ItemId, ItemKind } from '@/features/items';

export type DragState =
    | { kind: 'none' }
    | {
          kind: 'dragging';
          itemId: ItemId;
          itemKind: ItemKind;
          q: number;
          r: number;
          valid: boolean;
      };

type MapDragState = {
    drag: DragState;
    setDrag: (drag: DragState) => void;
    clearDrag: () => void;
};

function dragEquals(a: DragState, b: DragState): boolean {
    if (a.kind !== b.kind) return false;
    if (a.kind === 'none') return true;
    return (
        b.kind === 'dragging' &&
        a.itemId === b.itemId &&
        a.itemKind === b.itemKind &&
        a.q === b.q &&
        a.r === b.r &&
        a.valid === b.valid
    );
}

export const useMapDragStore = create<MapDragState>((set) => ({
    drag: { kind: 'none' },
    setDrag: (drag) => set((state) => (dragEquals(state.drag, drag) ? state : { drag })),
    clearDrag: () =>
        set((state) => (state.drag.kind === 'none' ? state : { drag: { kind: 'none' } })),
}));