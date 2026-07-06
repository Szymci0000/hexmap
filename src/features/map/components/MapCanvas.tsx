import { Application } from '@pixi/react';
import { useRef, useState, type ReactNode } from 'react';

import { execute } from '@/features/commands';
import { useItemsStore, type ItemId } from '@/features/items';
import { resolveMapBackgroundColor } from '@/features/map/lib/map-content';
import { TOKEN_DEFAULT_SIZE } from '@/features/map/lib/token-constants';
import { cn } from '@/shared';
import {
    ContextMenu,
    ContextMenuContent,
    ContextMenuGroup,
    ContextMenuItem,
    ContextMenuTrigger,
} from '@/shared/ui/context-menu';

import { cellFromHoverTarget, useMapHoverStore, type HoverTarget } from '../interaction/hover-store';
import { ApplicationBackground } from './ApplicationBackground';
import { useMapClipboardStore } from '../clipboard/clipboard-store';
import { canPasteMapItemAtCell, copyMapItemToClipboard, pasteMapItemFromClipboard } from '../clipboard/map-item-clipboard';

export type MapCanvasProps = {
    mapId: ItemId;
    children?: ReactNode;
    className?: string;
};

export function MapCanvas({ children, className, mapId }: MapCanvasProps) {
    const containerRef = useRef<HTMLDivElement>(null);
    const backgroundColor = useItemsStore((s) =>
        resolveMapBackgroundColor(s.itemsById, s.selectedId),
    );
    const [target, setTarget] = useState<HoverTarget>({ kind: 'none' });


    const clipboardPayload = useMapClipboardStore((s) => s.payload);
    const itemsById = useItemsStore((s) => s.itemsById);

    const copyTarget =
        target.kind === 'hex' || target.kind === 'token'
            ? itemsById[target.itemId]
            : undefined;

    const pasteCell = cellFromHoverTarget(target);

    return (
        <ContextMenu
            onOpenChange={(open) => {
                if (open) {
                    setTarget(useMapHoverStore.getState().hover);
                }
            }}
        >
            <ContextMenuTrigger>
                <div ref={containerRef} className={cn('h-full w-full', className)}>
                    <Application
                        background={backgroundColor}
                        resizeTo={containerRef}
                        backgroundColor={backgroundColor}
                        backgroundAlpha={1}
                        antialias
                    >
                        <ApplicationBackground color={backgroundColor} />
                        {children}
                    </Application>
                </div>
            </ContextMenuTrigger>
            <ContextMenuContent>
                <ContextMenuGroup>
                    {target.kind === 'cell' ? (
                        <ContextMenuItem
                            onClick={() => {
                                execute({
                                    type: 'item.create',
                                    input: {
                                        kind: 'hex',
                                        title: 'untitled',
                                        parentId: mapId,
                                        content: {
                                            q: target.q,
                                            r: target.r,
                                        },
                                    },
                                });
                            }}
                        >
                            add hex
                        </ContextMenuItem>
                    ) : null}
                    {target.kind === 'cell' || target.kind === 'hex' ? (
                        <ContextMenuItem
                            onClick={() => {
                                execute({
                                    type: 'item.create',
                                    input: {
                                        kind: 'token',
                                        title: 'untitled',
                                        parentId: mapId,
                                        content: {
                                            q: target.q,
                                            r: target.r,
                                            size: TOKEN_DEFAULT_SIZE,
                                        },
                                    },
                                });
                            }}
                        >
                            add token
                        </ContextMenuItem>
                    ) : null}

                    {target.kind === 'token' || target.kind === 'hex' ? (
                        <ContextMenuItem variant='destructive'
                            onClick={() => {
                                execute({
                                    type: 'item.delete',
                                    id: target.itemId
                                });
                            }}
                        >
                            delete
                        </ContextMenuItem>
                    ) : null}

                    {copyTarget ? (
                        <ContextMenuItem
                            onClick={() => copyMapItemToClipboard(copyTarget)}
                        >
                            copy
                        </ContextMenuItem>
                    ) : null}
                    {clipboardPayload && pasteCell && canPasteMapItemAtCell(mapId, pasteCell, clipboardPayload)  ? (
                        <ContextMenuItem
                            onClick={() => {
                                pasteMapItemFromClipboard(mapId, pasteCell)
                                
                            }}
                        >
                            paste
                        </ContextMenuItem>
                    ) : null}
                </ContextMenuGroup>
            </ContextMenuContent>
        </ContextMenu>
    );
}
