import type { Graphics } from 'pixi.js';
import { useCallback } from 'react';

import { useMapCameraStore } from '../../interaction/camera-store';
import { useMapDragStore } from '../../interaction/drag-store';
import { MAP_Z } from '../../lib/map-z-order';
import { drawDropTarget } from '../../render/draw-drop-target';

export function DropTargetLayer() {
    const drag = useMapDragStore((s) => s.drag);
    const version = useMapCameraStore((s) => s.version);

    const draw = useCallback(
        (g: Graphics) => {
            const { scale } = useMapCameraStore.getState();
            drawDropTarget(g, drag, scale);
        },
        [drag, version],
    );

    return <pixiGraphics draw={draw} eventMode="none" zIndex={MAP_Z.dropTarget} />;
}