import type { Viewport } from 'pixi-viewport';
import { useEffect, type RefObject } from 'react';

import { attachCellHover } from '../../interaction/viewport/attach-cell-hover';

export function useViewportCellHover(
    viewportRef: RefObject<Viewport | null>,
    isInitialised: boolean,
) {
    useEffect(() => {
        const vp = viewportRef.current;
        if (!vp || !isInitialised) return;
        return attachCellHover(vp);
    }, [isInitialised, viewportRef]);
}
