import type { Viewport } from 'pixi-viewport';

import { useMapCameraStore } from '../camera-store';

export function syncCameraFromViewport(vp: Viewport) {
    if (vp.destroyed) return;
    const bounds = vp.getVisibleBounds();
    useMapCameraStore.getState().sync({
        scale: vp.scaled,
        bounds: {
            left: bounds.left,
            top: bounds.top,
            right: bounds.right,
            bottom: bounds.bottom,
        },
    });
}
