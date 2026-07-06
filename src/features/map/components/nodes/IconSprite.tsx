import type { Texture } from 'pixi.js';
import { useEffect, useState } from 'react';

import { loadIconTexture } from '../../lib/load-icon-texture';

type IconSpriteProps = {
    icon: string;
    size: number;
    x?: number;
    y?: number;
    color?: string;
};

export function IconSprite({ icon, size, x = 0, y = 0, color }: IconSpriteProps) {
    const [texture, setTexture] = useState<Texture | null>(null);

    useEffect(() => {
        let cancelled = false;
        loadIconTexture(icon)
            .then((t) => {
                if (!cancelled) setTexture(t);
            })
            .catch(console.error);
        return () => {
            cancelled = true;
        };
    }, [icon]);

    if (!texture) return null;

    return (
        <pixiSprite
            texture={texture}
            anchor={0.5}
            x={x}
            y={y}
            width={size}
            height={size}
            tint={color ?? 0xffffff}
        />
    );
}
