import { useEffect } from 'react';
import type { Container, FederatedPointerEvent, IHitArea } from 'pixi.js';
import type { RefObject } from 'react';

import { execute } from '@/features/commands';
import type { ItemId, ItemKind } from '@/features/items';
import { useAsRef } from '@/shared/hooks/use-as-ref';

import { flat_hex_to_pixel, pixel_to_flat_hex } from '../lib/hex-math';
import { MAP_Z } from '../lib/map-z-order';
import { useMapCameraStore } from './camera-store';
import { useMapDragStore } from './drag-store';
import { useMapHoverStore, type HoverTarget } from './hover-store';
import { isPanGesture } from './viewport/is-pan-gesture';

// Pixels the pointer must travel (in screen space) before a press becomes a drag.
const DRAG_THRESHOLD_PX = 4;

export type DragCell = { q: number; r: number };

export type UseNodeDragOptions = {
    nodeRef: RefObject<Container | null>;
    hitArea: IHitArea;
    itemId: ItemId;
    itemKind: ItemKind;
    q: number;
    r: number;
    /** What to highlight on hover (kind-specific). */
    hoverTarget: HoverTarget;
    /** Fired on a genuine click (a press with no drag). */
    onClick?: () => void;
    /** May this node be dragged right now? Default: yes. (Tools plug in here.) */
    canDrag?: () => boolean;
    /** Is dropping on this cell allowed? Default: yes. (Per-kind rules plug in here.) */
    validateDrop?: (cell: DragCell) => boolean;
    /** Perform the drop. Default: move the item via a command. (Custom actions plug in here.) */
    onDrop?: (cell: DragCell) => void;
};

function restingZIndex(itemKind: ItemKind): number {
    return itemKind === 'token' ? MAP_Z.token : MAP_Z.hex;
}

export function useNodeDrag(options: UseNodeDragOptions) {
    const { nodeRef, hitArea } = options;
    // Handlers read the newest options through this ref, so we register Pixi
    // listeners once instead of on every render — even though callbacks like
    // onClick/onDrop are recreated each render.
    const opts = useAsRef(options);

    // Keep static Pixi props in sync when they change.
    useEffect(() => {
        const node = nodeRef.current;
        if (!node) return;
        node.eventMode = 'static';
        node.cursor = 'pointer';
        node.hitArea = hitArea;
    }, [nodeRef, hitArea]);

    // Register the interaction once.
    useEffect(() => {
        const node = nodeRef.current;
        if (!node) return;

        let drag: {
            pointerId: number;
            startX: number;
            startY: number;
            originX: number;
            originY: number;
            moved: boolean;
            restingZIndex: number;
        } | null = null;
        // When a drag ends, the trailing pointertap must not run onClick.
        let suppressTap = false;
        let panTrack: { pointerId: number; startX: number; startY: number } | null = null;

        const clearPanTrack = () => {
            if (!panTrack) return;
            node.off('globalpointermove', onPanMove);
            node.off('pointerup', onPanUp);
            node.off('pointerupoutside', onPanUp);
            panTrack = null;
        };

        const onPanMove = (e: FederatedPointerEvent) => {
            if (!panTrack || e.pointerId !== panTrack.pointerId) return;
            const dx = e.global.x - panTrack.startX;
            const dy = e.global.y - panTrack.startY;
            const scale = useMapCameraStore.getState().scale || 1;
            if (Math.hypot(dx, dy) >= DRAG_THRESHOLD_PX / scale) suppressTap = true;
        };

        const onPanUp = (e: FederatedPointerEvent) => {
            if (!panTrack || e.pointerId !== panTrack.pointerId) return;
            clearPanTrack();
        };

        // The node's parent is the viewport; toLocal() applies the pan/zoom transform.
        const toWorld = (e: FederatedPointerEvent) =>
            node.parent ? node.parent.toLocal(e.global) : { x: e.global.x, y: e.global.y };
        const targetCell = (): DragCell => pixel_to_flat_hex(node.x, node.y);
        const validate = (cell: DragCell) => opts.current.validateDrop?.(cell) ?? true;

        const onMove = (e: FederatedPointerEvent) => {
            if (!drag || e.pointerId !== drag.pointerId) return;
            const world = toWorld(e);
            const dx = world.x - drag.startX;
            const dy = world.y - drag.startY;

            if (!drag.moved) {
                const scale = useMapCameraStore.getState().scale || 1;
                if (Math.hypot(dx, dy) < DRAG_THRESHOLD_PX / scale) return;
                drag.moved = true;
                node.cursor = 'grabbing';
                useMapHoverStore.getState().clearHover();
                node.zIndex = MAP_Z.dragging;
            }

            node.x = drag.originX + dx;
            node.y = drag.originY + dy;

            const cell = targetCell();
            useMapDragStore.getState().setDrag({
                kind: 'dragging',
                itemId: opts.current.itemId,
                itemKind: opts.current.itemKind,
                q: cell.q,
                r: cell.r,
                valid: validate(cell),
            });
        };

        const onUp = (e: FederatedPointerEvent) => {
            if (!drag || e.pointerId !== drag.pointerId) return;

            if (drag.moved) {
                suppressTap = true;
                const cell = targetCell();
                const { q, r, itemId, onDrop } = opts.current;
                const changed = cell.q !== q || cell.r !== r;

                if (changed && validate(cell)) {
                    const snapped = flat_hex_to_pixel(cell.q, cell.r);
                    node.x = snapped.x;
                    node.y = snapped.y;
                    if (onDrop) onDrop(cell);
                    else
                        execute({
                            type: 'item.patchContent',
                            id: itemId,
                            patch: { q: cell.q, r: cell.r },
                        });
                } else {
                    // Invalid target or dropped on the same cell: snap back.
                    node.x = drag.originX;
                    node.y = drag.originY;
                }

                node.zIndex = drag.restingZIndex;
            }

            node.off('globalpointermove', onMove);
            node.off('pointerup', onUp);
            node.off('pointerupoutside', onUp);
            useMapDragStore.getState().clearDrag();
            node.cursor = 'pointer';
            drag = null;
        };

        const onDown = (e: FederatedPointerEvent) => {
            suppressTap = false;
            clearPanTrack();

            if (isPanGesture(e)) {
                // Middle-click never selects; Space+left only suppresses tap after movement
                // (the node stays put while the viewport pans, so Pixi still emits pointertap).
                if (e.button === 1) suppressTap = true;
                else {
                    panTrack = { pointerId: e.pointerId, startX: e.global.x, startY: e.global.y };
                    node.on('globalpointermove', onPanMove);
                    node.on('pointerup', onPanUp);
                    node.on('pointerupoutside', onPanUp);
                }
                return;
            }
            if (e.button !== 0) return;
            if (opts.current.canDrag?.() === false) return;
            e.stopPropagation();
            const world = toWorld(e);
            drag = {
                pointerId: e.pointerId,
                startX: world.x,
                startY: world.y,
                originX: node.x,
                originY: node.y,
                moved: false,
                restingZIndex: restingZIndex(opts.current.itemKind),
            };
            node.on('globalpointermove', onMove);
            node.on('pointerup', onUp);
            node.on('pointerupoutside', onUp);
        };

        const onTap = (e: FederatedPointerEvent) => {
            e.stopPropagation();
            if (suppressTap) {
                suppressTap = false;
                return;
            }
            opts.current.onClick?.();
        };

        const onOver = () => {
            if (useMapDragStore.getState().drag.kind !== 'none') return;
            useMapHoverStore.getState().setHover(opts.current.hoverTarget);
        };
        const onOut = () => useMapHoverStore.getState().clearHover();

        node.on('pointerdown', onDown);
        node.on('pointertap', onTap);
        node.on('pointerover', onOver);
        node.on('pointerout', onOut);
        return () => {
            clearPanTrack();
            node.off('pointerdown', onDown);
            node.off('pointertap', onTap);
            node.off('pointerover', onOver);
            node.off('pointerout', onOut);
            node.off('globalpointermove', onMove);
            node.off('pointerup', onUp);
            node.off('pointerupoutside', onUp);
        };
    }, [nodeRef, opts]);
}
