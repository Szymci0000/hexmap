import type { Graphics } from 'pixi.js';

import { pixel_to_flat_hex } from '../lib/hex-math';
import type { CameraBounds } from '../interaction/camera-store';
import { traceHex } from './hex-draw';

const GRID_COLOR = 0x475569;

/** Draw the hex grid covering the currently visible camera bounds. */
export function drawGrid(g: Graphics, bounds: CameraBounds, scale: number) {
    g.clear();
    if (bounds.right <= bounds.left || bounds.bottom <= bounds.top) return;

    const corners = [
        pixel_to_flat_hex(bounds.left, bounds.top),
        pixel_to_flat_hex(bounds.right, bounds.top),
        pixel_to_flat_hex(bounds.right, bounds.bottom),
        pixel_to_flat_hex(bounds.left, bounds.bottom),
    ];

    let minQ = Infinity;
    let maxQ = -Infinity;
    let minR = Infinity;
    let maxR = -Infinity;
    for (const { q, r } of corners) {
        minQ = Math.min(minQ, q);
        maxQ = Math.max(maxQ, q);
        minR = Math.min(minR, r);
        maxR = Math.max(maxR, r);
    }

    g.setStrokeStyle({ width: 1 / (scale || 1), color: GRID_COLOR, alpha: 0.6 });
    for (let q = minQ; q <= maxQ; q++) {
        for (let r = minR; r <= maxR; r++) {
            traceHex(g, q, r);
        }
    }
    g.stroke();
}
