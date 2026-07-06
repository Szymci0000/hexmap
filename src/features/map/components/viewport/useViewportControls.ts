import type { Application } from 'pixi.js';
import type { Viewport } from 'pixi-viewport';
import { useEffect, type RefObject } from 'react';

import { attachViewportControls } from '../../interaction/viewport/attach-viewport-controls';

export function useViewportControls(
    viewportRef: RefObject<Viewport | null>,
    app: Application | undefined,
    isInitialised: boolean,
) {
    useEffect(() => {
        const vp = viewportRef.current;
        if (!vp || !isInitialised || !app?.renderer) return;

        vp.eventMode = 'static';
        vp.sortableChildren = true;
        return attachViewportControls(vp, app);
    }, [app, isInitialised, viewportRef]);
}
