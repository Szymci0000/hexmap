import { useCallback, useMemo, useRef } from 'react';
import { Container, Graphics, Polygon } from 'pixi.js';

import { useInspectorStore } from '@/features/inspector';
import { useItemsStore, type ItemId } from '@/features/items';

import { flat_hex_corners, flat_hex_to_pixel, HEX_SIZE } from '../../lib/hex-math';
import { HIGHLIGHT_STYLES } from '../../lib/highlight-styles';
import { MAP_Z } from '../../lib/map-z-order';
import { paintHex } from '../../render/hex-draw';
import { useMapHoverStore, type HoverTarget } from '../../interaction/hover-store';
import { HexImageSprite } from './HexImageSprite';
import { useNodeDrag } from '../../interaction/use-node-drag';
import { useDragToolsStore } from '../../interaction/tools-store';
import { execute } from '@/features/commands';

export type MapHexNodeProps = {
    itemId: ItemId;
    q: number;
    r: number;
    fillColor?: string;
    strokeColor?: string;
    strokeWidth?: number | null;
    image?: string; 
};

export function MapHexNode({
    itemId,
    q,
    r,
    fillColor = '#cecece',
    strokeColor = 'yellow',
    strokeWidth = 0,
    image
}: MapHexNodeProps) {
    const containerRef = useRef<Container>(null);
    const { x, y } = flat_hex_to_pixel(q, r);

    const isHovered = useMapHoverStore(
        (s) => s.hover.kind === 'hex' && s.hover.itemId === itemId,
    );

    const isSelected = useItemsStore((s) => s.selectedId) === itemId;

    const hitArea = useMemo(() => {
        const corners = flat_hex_corners(0, 0, HEX_SIZE);
        return new Polygon(corners.flatMap((c) => [c.x, c.y]));
    }, []);

    const draw = useCallback(
        (g: Graphics) => {
            g.clear();
            paintHex(g, 0, 0, { fillColor, strokeColor, strokeWidth: strokeWidth ?? 0 });
        },
        [fillColor, strokeColor, strokeWidth],
    );

    const makeHighlight = useCallback(
        (color: string, width: number) =>
            (g: Graphics) => {
                g.clear();
                paintHex(g, 0, 0, { strokeColor: color, strokeWidth: width });
            },
        [],
    );


    const hoverTarget = useMemo<HoverTarget>(
        () => ({ kind: 'hex', itemId, q, r }),
        [itemId, q, r],
    );

    useNodeDrag({
        nodeRef: containerRef,
        hitArea,
        itemId,
        itemKind: 'hex',
        q,
        r,
        hoverTarget,
        canDrag: () => useDragToolsStore.getState().isDraggable('hex'),
        validateDrop: () => true,
        onDrop:(cell)=>{
            const cellItems = Object.values(useItemsStore.getState().itemsById).filter((item) => item.kind === 'hex' && (item.content as { q?: number; r?: number }).q === cell.q && (item.content as { q?: number; r?: number }).r === cell.r);

            if(cellItems){
                cellItems.forEach(item=>{
                    execute({
                    type: 'item.patchContent',
                    id: item.id,
                    patch: { q: q, r: r },
                })
            });
            }
            
            execute({
                type: 'item.patchContent',
                id: itemId,
                patch: { q: cell.q, r: cell.r },
            });
        },
        onClick: () => {
            useItemsStore.getState().selectItem(itemId);
            useInspectorStore.getState().openInspector(itemId);
        },
    });

    return (
        <pixiContainer ref={containerRef} x={x} y={y} zIndex={MAP_Z.hex}>
            <pixiGraphics draw={draw} eventMode="none" />
            {image ? <HexImageSprite image={image} /> : null}
            {isSelected && (
                <pixiGraphics
                    draw={makeHighlight(HIGHLIGHT_STYLES.selected.color, HIGHLIGHT_STYLES.selected.width)}
                    eventMode="none"
                />
            )}
            {isHovered && (
                <pixiGraphics
                    draw={makeHighlight(HIGHLIGHT_STYLES.hover.color, HIGHLIGHT_STYLES.hover.width)}
                    eventMode="none"
                />
            )}
        </pixiContainer>
    );
}
