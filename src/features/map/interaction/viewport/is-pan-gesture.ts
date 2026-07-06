import type { FederatedPointerEvent } from 'pixi.js';

import { isSpacePanActive } from './pan-modifier-store';

/** True when the pointer should pan the viewport instead of interacting with map items. */
export function isPanGesture(e: FederatedPointerEvent): boolean {
    return e.button === 1 || isSpacePanActive();
}
