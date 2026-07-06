export const HEX_SIZE = 32;
const SQRT3 = Math.sqrt(3);

export function flat_hex_to_pixel(q: number, r: number) {
    const x = (3 / 2) * q * HEX_SIZE;
    const y = (SQRT3 / 2) * q * HEX_SIZE + SQRT3 * r * HEX_SIZE;
    return { x, y };
}

/** Round fractional axial coords to nearest hex (cube rounding). */
function axialRound(q: number, r: number) {
    const x = q;
    const z = r;
    const y = -x - z;
    let rx = Math.round(x);
    let ry = Math.round(y);
    let rz = Math.round(z);
    const xDiff = Math.abs(rx - x);
    const yDiff = Math.abs(ry - y);
    const zDiff = Math.abs(rz - z);
    if (xDiff > yDiff && xDiff > zDiff) rx = -ry - rz;
    else if (yDiff > zDiff) ry = -rx - rz;
    else rz = -rx - ry;
    return { q: rx, r: rz };
}

export function pixel_to_flat_hex(x: number, y: number) {
    x = x / HEX_SIZE;
    y = y / HEX_SIZE;
    const q = (2 / 3) * x;
    const r = (-1 / 3) * x + (SQRT3 / 3) * y;
    return axialRound(q, r);
}

/** Six corners for flat-top hex centered at (cx, cy). */
export function flat_hex_corners(cx: number, cy: number, size = HEX_SIZE) {
    const corners: { x: number; y: number }[] = [];
    for (let i = 0; i < 6; i++) {
        const angle = (Math.PI / 180) * (60 * i);
        corners.push({
            x: cx + size * Math.cos(angle),
            y: cy + size * Math.sin(angle),
        });
    }
    return corners;
}

export function hexKey(q: number, r: number) {
    return `${q},${r}`;
}
