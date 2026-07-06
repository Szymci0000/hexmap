import { HEX_SIZE } from './hex-math';

/** Where token `index` of a `count`-token cell sits, relative to the hex center. */
export function cellTokenOffset(index: number, count: number): { dx: number; dy: number } {
    if (count <= 1) return { dx: 0, dy: 0 };
    const radius = HEX_SIZE * 0.42;
    const angle = (2 * Math.PI * index) / count - Math.PI / 2; // start at top
    return { dx: radius * Math.cos(angle), dy: radius * Math.sin(angle) };
}