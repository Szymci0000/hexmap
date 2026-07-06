import type { Application } from 'pixi.js';
import type { Viewport } from 'pixi-viewport';

import { VIEWPORT_WORLD_SIZE, VIEWPORT_ZOOM_MAX, VIEWPORT_ZOOM_MIN } from './constants';
import { isEditableTarget } from './is-editable-target';
import { usePanModifierStore } from './pan-modifier-store';
import { syncCameraFromViewport } from './sync-camera-from-viewport';

/** Wire zoom, pan (middle mouse / Space+drag), resize, and camera sync. Returns cleanup. */
export function attachViewportControls(vp: Viewport, app: Application): () => void {
    // Panning: middle mouse always; left mouse only while Space is held.
    const applyDrag = () => {
        const spaceHeld = usePanModifierStore.getState().spaceHeld;
        vp.drag({ mouseButtons: spaceHeld ? 'middle left' : 'middle' });
    };

    vp.wheel().decelerate().clampZoom({ minScale: VIEWPORT_ZOOM_MIN, maxScale: VIEWPORT_ZOOM_MAX });
    applyDrag();

    const onKeyDown = (e: KeyboardEvent) => {
        if (e.code !== 'Space' || usePanModifierStore.getState().spaceHeld) return;
        if (isEditableTarget(document.activeElement)) return;
        e.preventDefault();
        usePanModifierStore.getState().setSpaceHeld(true);
        applyDrag();
        vp.cursor = 'grab';
    };
    const onKeyUp = (e: KeyboardEvent) => {
        if (e.code !== 'Space' || !usePanModifierStore.getState().spaceHeld) return;
        usePanModifierStore.getState().setSpaceHeld(false);
        applyDrag();
        vp.cursor = 'default';
    };
    const onBlur = () => {
        if (!usePanModifierStore.getState().spaceHeld) return;
        usePanModifierStore.getState().setSpaceHeld(false);
        applyDrag();
        vp.cursor = 'default';
    };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('blur', onBlur);

    const resize = () => {
        if (vp.destroyed) return;
        vp.resize(app.screen.width, app.screen.height, VIEWPORT_WORLD_SIZE, VIEWPORT_WORLD_SIZE);
        syncCameraFromViewport(vp);
    };
    resize();

    const onCameraChange = () => syncCameraFromViewport(vp);

    const renderer = app.renderer;
    renderer.on('resize', resize);
    vp.on('moved', onCameraChange);
    vp.on('zoomed', onCameraChange);

    return () => {
        window.removeEventListener('keydown', onKeyDown);
        window.removeEventListener('keyup', onKeyUp);
        window.removeEventListener('blur', onBlur);
        usePanModifierStore.getState().setSpaceHeld(false);
        if (vp.destroyed) return;
        renderer.off('resize', resize);
        vp.off('moved', onCameraChange);
        vp.off('zoomed', onCameraChange);
        vp.plugins.remove('drag');
        vp.plugins.remove('wheel');
        vp.plugins.remove('decelerate');
        vp.plugins.remove('clampZoom');
    };
}
