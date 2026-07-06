import { useApplication } from '@pixi/react';
import { Color } from 'pixi.js';
import { useEffect } from 'react';

type ApplicationBackgroundProps = {
    color: string;
};

/** Keeps Pixi Application clear color in sync when the active map changes. */
export function ApplicationBackground({ color }: ApplicationBackgroundProps) {
    const { app, isInitialised } = useApplication();

    useEffect(() => {
        if (!isInitialised) return;
        app.renderer.background.color = new Color(color);
        app.renderer.background.alpha = 1;
    }, [app, color, isInitialised]);

    return null;
}
