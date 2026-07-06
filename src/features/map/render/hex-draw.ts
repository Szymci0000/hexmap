import type { Graphics } from 'pixi.js';

import { flat_hex_corners, flat_hex_to_pixel, HEX_SIZE } from '../lib/hex-math';

function traceHexAtPixel(g: Graphics, cx: number, cy: number, size = HEX_SIZE) {
    const corners = flat_hex_corners(cx, cy, size);
    g.moveTo(corners[0].x, corners[0].y);
    for (let i = 1; i < corners.length; i++) {
        g.lineTo(corners[i].x, corners[i].y);
    }
    g.closePath();
}

/** Trace a flat-top hex path at axial cell (q, r). Call g.fill()/g.stroke() afterwards. */
export function traceHex(g: Graphics, q: number, r: number, size = HEX_SIZE) {
    const { x, y } = flat_hex_to_pixel(q, r);
    traceHexAtPixel(g, x, y, size);
}

export type HexPaint = {
    fillColor?: string | null;
    strokeColor?: string;
    /** Stroke width in world units; divide by camera scale for constant screen width. */
    strokeWidth?: number;
};

/** Paint a single flat-top hex (optional fill + stroke) at axial cell (q, r). */
export function paintHex(
    g: Graphics,
    q: number,
    r: number,
    { fillColor = null, strokeColor = 'green', strokeWidth = 0 }: HexPaint = {},
) {
    traceHex(g, q, r);

    if (fillColor) {
        g.setFillStyle({ color: fillColor, alpha: 1 });
        g.fill();
        traceHex(g, q, r);
    }

    g.setStrokeStyle({ width: strokeWidth, color: strokeColor, alpha: 0.9, alignment: 1 });
    g.stroke();
}
