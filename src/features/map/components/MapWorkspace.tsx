import type { Viewport } from 'pixi-viewport';
import { useRef } from 'react';

import { getDescendantItems, useItemsStore } from '@/features/items';
import { asHexContent, asMapContent, asTokenContent } from '@/shared/types/item-content';

import { MapCanvas } from './MapCanvas';
import { MapViewport } from './MapViewport';
import { GridLayer } from './layers/GridLayer';
import { HoverLayer } from './layers/HoverLayer';
import { MapHexNode } from './nodes/MapHexNode';
import { MapTokenNode } from './nodes/MapTokenNode';
import { resolveMapId } from '../lib/map-selectors';
import { DropTargetLayer } from './layers/DropTargetLayer';
import { hexKey } from '../lib/hex-math';
import { cellTokenOffset } from '../lib/token-layout';

export function MapWorkspace() {
    const selectedId = useItemsStore((s) => s.selectedId);
    const itemsById = useItemsStore((s) => s.itemsById);
    const childIds = useItemsStore((s) => s.childIds);
    const viewportRef = useRef<Viewport>(null);

    const selected = selectedId ? itemsById[selectedId] : undefined;
    const mapId = resolveMapId(itemsById, selected);
    const { showGrid } = asMapContent(mapId ? itemsById[mapId]?.content : undefined);

    const descendantItems = mapId ? getDescendantItems(mapId, itemsById, childIds) : [];
    const hexes = descendantItems.filter((item) => item.kind === 'hex');
    const tokens = descendantItems.filter((item) => item.kind === 'token');

    const tokensByCell = new Map<string, typeof tokens>();
    for (const token of tokens) {
        const { q, r } = asTokenContent(token.content);
        const key = hexKey(q, r);
        const bucket = tokensByCell.get(key);
        if (bucket) bucket.push(token);
        else tokensByCell.set(key, [token]);
    }

    if (!mapId) return null;

    return (
        <div className="relative h-full min-h-0 w-full flex-1">
            <MapCanvas mapId={mapId} className="absolute inset-0 h-full w-full">
                <MapViewport viewportRef={viewportRef}>

                    {hexes.map((hex) => {
                        const { q, r, fillColor, strokeColor, strokeWidth, image } = asHexContent(hex.content);
                        return (
                            <MapHexNode
                                key={hex.id}
                                itemId={hex.id}
                                q={q}
                                r={r}
                                fillColor={fillColor}
                                strokeColor={strokeColor}
                                strokeWidth={strokeWidth}
                                image={image}
                            />
                        );
                    })}

                    {[...tokensByCell.values()].flatMap((cellTokens) =>
                        cellTokens.map((token, indexInCell) => {
                            const { q, r, icon, iconColor, shapeColor, shape, size } = asTokenContent(
                                token.content,
                            );
                            const { dx, dy } = cellTokenOffset(indexInCell, cellTokens.length);
                            return (
                                <MapTokenNode
                                    key={token.id}
                                    itemId={token.id}
                                    q={q}
                                    r={r}
                                    icon={icon}
                                    iconColor={iconColor}
                                    shapeColor={shapeColor}
                                    shape={shape}
                                    size={size}
                                    offsetX={dx}
                                    offsetY={dy}
                                />
                            );
                        }),
                    )}
                    {showGrid && <GridLayer />}

                    <HoverLayer />
                    <DropTargetLayer />
                </MapViewport>
            </MapCanvas>
        </div>
    );
}
