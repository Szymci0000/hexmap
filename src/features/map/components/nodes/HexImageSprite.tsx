import type { Graphics, Texture } from 'pixi.js';
import { useCallback, useEffect, useState } from 'react';

import { flat_hex_corners, HEX_SIZE } from '../../lib/hex-math';
import { loadImageTexture } from '../../lib/load-image-texture';

type HexImageSpriteProps = {
    image: string;
    /** Square size in world units. Defaults to cover a flat-top hex. */
    size?: number;
    alpha?: number;
};

export function HexImageSprite({
    image,
    size = HEX_SIZE * 2,
    alpha = 1,
}: HexImageSpriteProps) {
    const [texture, setTexture] = useState<Texture | null>(null);
    const [mask, setMask] = useState<Graphics | null>(null);

    const drawMask = useCallback((g: Graphics) => {
        g.clear();
        const corners = flat_hex_corners(0, 0, HEX_SIZE);
        g.moveTo(corners[0].x, corners[0].y);
        for (let i = 1; i < corners.length; i++) {
            g.lineTo(corners[i].x, corners[i].y);
        }
        g.closePath();
        g.fill(0xffffff);
    }, []);
    useEffect(() => {
        let cancelled = false;
        loadImageTexture(image)
            .then((t) => {
                if (!cancelled) setTexture(t);
            })
            .catch(console.error);
        return () => {
            cancelled = true;
        };
    }, [image]);

    if (!texture) return null;

    return (
        <pixiContainer>
            <pixiGraphics ref={setMask} draw={drawMask} eventMode="none" />
            <pixiSprite
                texture={texture}
                anchor={0.5}
                x={0}
                y={0}
                width={size}
                height={size}
                alpha={alpha}
                mask={mask}
                eventMode="none"
            />
        </pixiContainer>

    );
}