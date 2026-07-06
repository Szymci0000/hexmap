import { create } from 'zustand';

type PanModifierState = {
    spaceHeld: boolean;
    setSpaceHeld: (held: boolean) => void;
};

export const usePanModifierStore = create<PanModifierState>((set) => ({
    spaceHeld: false,
    setSpaceHeld: (spaceHeld) => set({ spaceHeld }),
}));

/** True when Space is held for viewport panning (not from pointer modifier state). */
export function isSpacePanActive(): boolean {
    return usePanModifierStore.getState().spaceHeld;
}
