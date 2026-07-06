import { useCallback, useMemo, useRef } from 'react';
import { Circle, Container, Graphics, Rectangle } from 'pixi.js';

import { useInspectorStore } from '@/features/inspector';
import { useItemsStore, type ItemId } from '@/features/items';

import { flat_hex_to_pixel } from '../../lib/hex-math';
import { HIGHLIGHT_STYLES } from '../../lib/highlight-styles';
import { MAP_Z } from '../../lib/map-z-order';
import { TOKEN_DEFAULT_SIZE, TOKEN_ICON_SCALE } from '../../lib/token-constants';
import { useMapHoverStore, type HoverTarget } from '../../interaction/hover-store';
import { IconSprite } from './IconSprite';
import { useNodeDrag } from '../../interaction/use-node-drag';
import { useDragToolsStore } from '../../interaction/tools-store';

export type MapTokenNodeProps = {
    itemId: ItemId;
    q: number;
    r: number;
    size?: number;
    icon?: string;
    iconColor?: string;
    shape?: 'square' | 'circle';
    shapeColor?: string;
    label?: string;
    offsetX?: number;
    offsetY?: number;
};

export function MapTokenNode({
    itemId,
    q,
    r,
    size = TOKEN_DEFAULT_SIZE,
    icon,
    iconColor = '#ffffff',
    shape = 'circle',
    shapeColor = '#1a1a1a',
    offsetX = 0, 
    offsetY = 0
}: MapTokenNodeProps) {
    const containerRef = useRef<Container>(null);
    const { x, y } = flat_hex_to_pixel(q, r);
    const radius = size / 2;
    const iconSize = Math.round(size * TOKEN_ICON_SCALE);

    const isHovered = useMapHoverStore(
        (s) => s.hover.kind === 'token' && s.hover.itemId === itemId,
    );

    const isSelected = useItemsStore((s) => s.selectedId) === itemId

    const hitArea = useMemo(() => {
        if (shape === 'square') {
            return new Rectangle(-radius, -radius, size, size);
        }
        return new Circle(0, 0, radius);
    }, [shape, radius, size]);

    const drawShape = useCallback(
        (g: Graphics) => {
            g.clear();
            if (shape === 'square') {
                g.roundRect(-radius, -radius, size, size, 4);
            } else {
                g.circle(0, 0, radius);
            }
            g.setFillStyle({ color: shapeColor, alpha: 0.92 });
            g.fill();
            if (shape === 'square') {
                g.roundRect(-radius, -radius, size, size, 4);
            } else {
                g.circle(0, 0, radius);
            }
            g.setStrokeStyle({ width: 2, color: '#ffffff', alpha: 0.35, alignment: 1 });
            g.stroke();
        },
        [shape, shapeColor, radius, size],
    );


    const makeHighlight = useCallback(
        (color: number | string, width = 2) =>
            (g: Graphics) => {
                g.clear();
                const pad = 1;
                const highlightSize = size + pad * 2;
                const highlightRadius = highlightSize / 2;
                if (shape === 'square') {
                    g.roundRect(-highlightRadius, -highlightRadius, highlightSize, highlightSize, 4);
                } else {
                    g.circle(0, 0, highlightRadius);
                }
                g.setStrokeStyle({ width, color, alpha: 1, alignment: 1 });
                g.stroke();
            },
        [shape, size],
    )

    const hoverTarget = useMemo<HoverTarget>(
        () => ({ kind: 'token', itemId, q, r }),
        [itemId, q, r],
    );

    useNodeDrag({
        nodeRef: containerRef,
        hitArea,
        itemId,
        itemKind: 'token',
        q,
        r,
        hoverTarget,
        canDrag: () => useDragToolsStore.getState().isDraggable('token'),
        onClick: () => {
            useItemsStore.getState().selectItem(itemId);
            useInspectorStore.getState().openInspector(itemId);
        },
    });

    // useEffect(() => {
    //     const node = containerRef.current;
    //     if (!node) return;
    //     node.eventMode = 'static';
    //     node.cursor = 'pointer';
    //     node.hitArea = hitArea;

    //     const onTap = (e: FederatedPointerEvent) => {
    //         e.stopPropagation();
    //         useItemsStore.getState().selectItem(itemId);
    //         useInspectorStore.getState().openInspector(itemId);
    //     };

    //     const onOver = () => {
    //         useMapHoverStore.getState().setHover({ kind: 'token', itemId, q, r });
    //     };

    //     const onOut = () => {
    //         useMapHoverStore.getState().clearHover();
    //     };

    //     node.on('pointertap', onTap);
    //     node.on('pointerover', onOver);
    //     node.on('pointerout', onOut);
    //     return () => {
    //         node.off('pointertap', onTap);
    //         node.off('pointerover', onOver);
    //         node.off('pointerout', onOut);
    //     };
    // }, [itemId, q, r, hitArea]);

    return (
        <pixiContainer ref={containerRef} x={x + offsetX} y={y + offsetY} zIndex={MAP_Z.token}>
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

            <pixiGraphics draw={drawShape} eventMode="none" />
            {icon ? <IconSprite icon={icon} size={iconSize} color={iconColor} /> : null}
        </pixiContainer>
    );
}
