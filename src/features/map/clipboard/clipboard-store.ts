import { create } from 'zustand';

import type { MapItemClipboardPayload } from './types';

type MapClipboardState = {
    payload: MapItemClipboardPayload | null;
    setPayload: (payload: MapItemClipboardPayload | null) => void;
    clear: () => void;
};

export const useMapClipboardStore = create<MapClipboardState>((set) => ({
    payload: null,
    setPayload: (payload) => set({ payload }),
    clear: () => set({ payload: null }),
}));
