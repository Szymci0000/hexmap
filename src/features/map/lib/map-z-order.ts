/** Viewport child draw order when sortableChildren is enabled. */
export const MAP_Z = {
    hex: 0,
    token: 10,
    grid: 20,
    hover: 30,
    dropTarget: 40,
    dragging: 50,
} as const;
