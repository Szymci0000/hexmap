export type MapContent = {
    hexSize?: number;
    backgroundColor?: string;
    showGrid?: boolean;
};

export type HexContent = {
    q: number;
    r: number;
    fillColor?: string;
    strokeColor?: string;
    strokeWidth?: number;
    image?: string 
};

export type TokenContent = {
    q: number;
    r: number;
    size:number;
    icon?: string;
    iconColor?: string;
    shape?: 'square'|'circle'|undefined;
    shapeColor?: string;
    label?: string;
};

export const DEFAULT_MAP_SHOW_GRID = true;

export function asMapContent(content: unknown): MapContent {
    if (!content || typeof content !== 'object') return { showGrid: DEFAULT_MAP_SHOW_GRID };
    const c = content as Record<string, unknown>;
    return {
        hexSize: typeof c.hexSize === 'number' ? c.hexSize : undefined,
        backgroundColor: typeof c.backgroundColor === 'string' ? c.backgroundColor : undefined,
        showGrid: typeof c.showGrid === 'boolean' ? c.showGrid : DEFAULT_MAP_SHOW_GRID,
    };
}

export function asHexContent(content: unknown): HexContent {
    if (!content || typeof content !== 'object') return { q: 0, r: 0 };
    const c = content as Record<string, unknown>;
    return {
        q: typeof c.q === 'number' ? c.q : 0,
        r: typeof c.r === 'number' ? c.r : 0,
        fillColor: typeof c.fillColor === 'string' ? c.fillColor : undefined,
        strokeColor: typeof c.strokeColor === 'string' ? c.strokeColor : undefined,
        strokeWidth: typeof c.strokeWidth === 'number' ? c.strokeWidth : undefined,
        image: typeof c.image === 'string' ? c.image : undefined,
    };
}

function parseTokenShape(value: unknown): TokenContent['shape'] {
    return value === 'square' || value === 'circle' ? value : undefined;
}

export function asTokenContent(content: unknown): TokenContent {
    if (!content || typeof content !== 'object') return { q: 0, r: 0, size: 20 };
    const c = content as Record<string, unknown>;
    return {
        q: typeof c.q === 'number' ? c.q : 0,
        r: typeof c.r === 'number' ? c.r : 0,
        size: typeof c.size === 'number' ? c.size : 20,
        icon: typeof c.icon === 'string' ? c.icon : undefined,
        iconColor: typeof c.iconColor === 'string' ? c.iconColor : undefined,
        label: typeof c.label === 'string' ? c.label : undefined,
        shape: parseTokenShape(c.shape),
        shapeColor: typeof c.shapeColor === 'string' ? c.shapeColor : undefined,
    };
}

