import type { ReactNode } from 'react';

import { execute, type CreateItemResult } from '@/features/commands';
import { useItemsStore, type ItemId } from '@/features/items';
import { defaultNoteContentJson } from '@/features/notes/default-content';
import {
    ContextMenu,
    ContextMenuContent,
    ContextMenuGroup,
    ContextMenuItem,
    ContextMenuTrigger,
} from '@/shared/ui/context-menu';
import { useConfirmStore } from '@/stores/confirm-store';

type ItemContextMenuProps = {
    itemId: ItemId;
    children: ReactNode;
};

export function ItemContextMenu({ itemId, children }: ItemContextMenuProps) {
    const selectItem = useItemsStore((s) => s.selectItem);
    const openConfirm = useConfirmStore((s) => s.openConfirm);

    return (
        <ContextMenu
            onOpenChange={(open) => {
                if (open) selectItem(itemId);
            }}
        >
            <ContextMenuTrigger>{children}</ContextMenuTrigger>
            <ContextMenuContent>
                <ContextMenuGroup>
                    <ContextMenuItem
                        onClick={() => {
                            const { id } = execute({
                                type: 'item.create',
                                input: {
                                    title: 'New note',
                                    kind: 'note',
                                    parentId: itemId,
                                    content: defaultNoteContentJson('New note'),
                                },
                            }) as CreateItemResult;
                            selectItem(id);
                        }}
                    >
                        Add Note
                    </ContextMenuItem>
                    <ContextMenuItem
                        variant="destructive"
                        onClick={() => {
                            openConfirm({
                                title: 'Delete item?',
                                description:
                                    'This will delete the item and everything inside it. This action can be undone.',
                                onConfirm: () => {
                                    execute({ type: 'item.delete', id: itemId });
                                },
                            });
                        }}
                    >
                        Delete Item
                    </ContextMenuItem>
                </ContextMenuGroup>
            </ContextMenuContent>
        </ContextMenu>
    );
}
