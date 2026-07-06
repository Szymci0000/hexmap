import { Assets, type Texture } from "pixi.js";

const ICON_TEXTURE_SIZE = 256;
const cache = new Map<string, Texture>()


export function iconifySvgUrl(icon: string): string {
    const [prefix, name] = icon.split(':');
    return `https://api.iconify.design/${prefix}/${name}.svg?width=${ICON_TEXTURE_SIZE}&height=${ICON_TEXTURE_SIZE}&color=%23ffffff`;
}

export async function loadIconTexture(
    icon: string,
): Promise<Texture> {
    const cached = cache.get(icon);
    if (cached) return Promise.resolve(cached);
    return Assets.load({ src: iconifySvgUrl(icon) }).then((texture: Texture) => {
        cache.set(icon, texture);
        return texture;
    });
}