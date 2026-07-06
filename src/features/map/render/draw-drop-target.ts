import type { Graphics } from 'pixi.js';

import type { DragState } from '../interaction/drag-store';
import { HIGHLIGHT_STYLES } from '../lib/highlight-styles';
import { traceHex } from './hex-draw';

/** Draw the translucent drop-target hex where the dragged node would land. */
export function drawDropTarget(g: Graphics, drag: DragState, scale: number) {
    g.clear();
    if (drag.kind !== 'dragging') return;

    const { color, width } = drag.valid
        ? HIGHLIGHT_STYLES.dropValid
        : HIGHLIGHT_STYLES.dropInvalid;

    traceHex(g, drag.q, drag.r);
    g.setFillStyle({ color, alpha: 0.15 });
    g.fill();

    traceHex(g, drag.q, drag.r);
    g.setStrokeStyle({ width: width / (scale || 1), color, alpha: 0.9, alignment: 1 });
    g.stroke()
}