import type { Graphics } from 'pixi.js';
import { useCallback } from 'react';

import { useMapCameraStore } from '../../interaction/camera-store';
import { useMapHoverStore } from '../../interaction/hover-store';
import { MAP_Z } from '../../lib/map-z-order';
import { drawHover } from '../../render/draw-hover';

export function HoverLayer() {
    const hover = useMapHoverStore((s) => s.hover);
    const version = useMapCameraStore((s) => s.version);

    const draw = useCallback(
        (g: Graphics) => {
            const { scale } = useMapCameraStore.getState();
            drawHover(g, hover, scale);
        },
        [hover, version],
    );

    return <pixiGraphics draw={draw} eventMode="none" zIndex={MAP_Z.hover} />;
}
