import { create } from 'zustand';

import type { ItemId } from '@/features/items';

export type HoverTarget =
    | { kind: 'none' }
    | { kind: 'cell'; q: number; r: number }
    | { kind: 'hex'; itemId: ItemId; q: number; r: number }
    | { kind: 'token'; itemId: ItemId; q: number; r: number };

export type HexCell = { q: number; r: number };

type MapHoverState = {
    hover: HoverTarget;
    setHover: (target: HoverTarget) => void;
    clearHover: () => void;
};

function hoverEquals(a: HoverTarget, b: HoverTarget): boolean {
    if (a.kind !== b.kind) return false;
    switch (a.kind) {
        case 'none':
            return true;
        case 'cell':
            return b.kind === 'cell' && a.q === b.q && a.r === b.r;
        case 'hex':
            return b.kind === 'hex' && a.itemId === b.itemId && a.q === b.q && a.r === b.r;
        case 'token':
            return b.kind === 'token' && a.itemId === b.itemId && a.q === b.q && a.r === b.r;
    }
}

export function cellFromHoverTarget(target: HoverTarget): HexCell | null {
    if (target.kind === 'cell' || target.kind === 'hex' || target.kind === 'token') {
        return { q: target.q, r: target.r };
    }
    return null;
}

export const useMapHoverStore = create<MapHoverState>((set) => ({
    hover: { kind: 'none' },
    setHover: (target) =>
        set((state) => {
            const hover = hoverEquals(state.hover, target) ? state.hover : target;
            if (hover === state.hover) return state;
            return { hover };
        }),
    clearHover: () =>
        set((state) => (state.hover.kind === 'none' ? state : { hover: { kind: 'none' } })),
}));
