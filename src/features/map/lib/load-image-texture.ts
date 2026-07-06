import { Assets, type Texture } from 'pixi.js';

const cache = new Map<string, Texture>();

export async function loadImageTexture(src: string): Promise<Texture> {
    const cached = cache.get(src);
    if (cached) return cached;

    const texture = await Assets.load<Texture>(src);
    cache.set(src, texture);
    return texture;
}