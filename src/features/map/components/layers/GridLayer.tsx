import type { Graphics } from 'pixi.js';
import { useCallback } from 'react';

import { useMapCameraStore } from '../../interaction/camera-store';
import { MAP_Z } from '../../lib/map-z-order';
import { drawGrid } from '../../render/draw-grid';

export function GridLayer() {
    const version = useMapCameraStore((s) => s.version);

    const draw = useCallback(
        (g: Graphics) => {
            const { scale, bounds } = useMapCameraStore.getState();
            drawGrid(g, bounds, scale);
        },
        [version],
    );

    return <pixiGraphics draw={draw} eventMode="none" zIndex={MAP_Z.grid} />;
}
