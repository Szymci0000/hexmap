import { create } from 'zustand';

export type CameraBounds = {
    left: number;
    top: number;
    right: number;
    bottom: number;
};

type CameraState = {
    scale: number;
    bounds: CameraBounds;
    /** Bumped on every camera change so imperative layers can rebuild their draw callback. */
    version: number;
    sync: (next: { scale: number; bounds: CameraBounds }) => void;
};

export const useMapCameraStore = create<CameraState>((set) => ({
    scale: 1,
    bounds: { left: 0, top: 0, right: 0, bottom: 0 },
    version: 0,
    sync: ({ scale, bounds }) =>
        set((state) => ({ scale, bounds, version: state.version + 1 })),
}));
