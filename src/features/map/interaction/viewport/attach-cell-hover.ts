import type { Viewport } from 'pixi-viewport';
import type { FederatedPointerEvent } from 'pixi.js';

import { pixel_to_flat_hex } from '../../lib/hex-math';
import { deselectToMap } from '../deselect-to-map';
import { useMapHoverStore } from '../hover-store';

/** Track hovered grid cell when the pointer is over empty viewport space. Returns cleanup. */
export function attachCellHover(vp: Viewport): () => void {
    const onPointerMove = (e: FederatedPointerEvent) => {
        if (e.target !== vp) return;
        const world = vp.toWorld(e.global);
        const { q, r } = pixel_to_flat_hex(world.x, world.y);
        useMapHoverStore.getState().setHover({ kind: 'cell', q, r });
    };

    const onTap = (e: FederatedPointerEvent) => {
        if (e.target !== vp) return;
        if (e.button !== 0) return;
        deselectToMap();
    };
    vp.on('pointertap', onTap);

    const onPointerLeave = () => {
        useMapHoverStore.getState().clearHover();
    };

    vp.on('pointermove', onPointerMove);
    vp.on('pointerleave', onPointerLeave);

    return () => {
        if (vp.destroyed) return;
        vp.off('pointermove', onPointerMove);
        vp.off('pointerleave', onPointerLeave);
        vp.off('pointertap', onTap);
    };
}
