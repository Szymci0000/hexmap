import type { Graphics } from 'pixi.js';

import type { HoverTarget } from '../interaction/hover-store';
import { HIGHLIGHT_STYLES } from '../lib/highlight-styles';
import { paintHex } from './hex-draw';

/**
 * Draw the hover highlight for an empty cell. Hex and token hover are drawn
 * per-node (see MapHexNode / MapTokenNode), so they are ignored here.
 */
export function drawHover(g: Graphics, hover: HoverTarget, scale: number) {
    g.clear();
    if (hover.kind !== 'cell') return;

    const { color, width } = HIGHLIGHT_STYLES.cell;
    paintHex(g, hover.q, hover.r, {
        strokeColor: color,
        strokeWidth: width / (scale || 1),
    });
}
