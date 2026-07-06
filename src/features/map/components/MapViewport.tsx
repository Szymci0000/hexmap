import { useApplication } from '@pixi/react';
import type { Viewport } from 'pixi-viewport';
import type { ReactNode, RefObject } from 'react';

import { VIEWPORT_WORLD_SIZE } from '../interaction/viewport/constants';
import { useViewportCellHover } from './viewport/useViewportCellHover';
import { useViewportControls } from './viewport/useViewportControls';

export type MapViewportProps = {
    children: ReactNode;
    viewportRef: RefObject<Viewport | null>;
};

export function MapViewport({ children, viewportRef }: MapViewportProps) {
    const { app, isInitialised } = useApplication();

    useViewportControls(viewportRef, app, isInitialised);
    useViewportCellHover(viewportRef, isInitialised);

    if (!isInitialised) {
        return null;
    }

    return (
        <pixiViewport
            ref={viewportRef}
            events={app.renderer.events}
            screenWidth={app.screen.width}
            screenHeight={app.screen.height}
            worldWidth={VIEWPORT_WORLD_SIZE}
            worldHeight={VIEWPORT_WORLD_SIZE}
            passiveWheel={false}
        >
            {children}
        </pixiViewport>
    );
}
