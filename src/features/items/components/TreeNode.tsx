import { type NodeRendererProps } from 'react-arborist';

import { type ItemTreeNode } from '@/features/items/lib/tree-data';
import { useItemsStore } from '@/features/items/store/items-store';
import { cn } from '@/shared/lib/utils';

import { ItemContextMenu } from './ItemContextMenu';
import { ItemKindIcon } from './ItemKindIcon';
import { TreeChevron } from './TreeChevron';

export function TreeNode({ node, style, dragHandle }: NodeRendererProps<ItemTreeNode>) {
    const hasChildren = (node.children?.length ?? 0) > 0;
    const selectItem = useItemsStore((s) => s.selectItem);
    const selectedId = useItemsStore((s) => s.selectedId);
    const itemKind = useItemsStore((s) => s.itemsById[node.data.id]?.kind);

    const isActive = selectedId === node.data.id;

    return (
        <ItemContextMenu itemId={node.data.id}>
            <div
                ref={dragHandle}
                style={style}
                className={cn(
                    'flex h-full cursor-pointer items-center justify-between rounded-sm px-3',
                    'hover:bg-sidebar-accent hover:text-sidebar-accent-foreground',
                    isActive && 'bg-sidebar-accent font-medium text-sidebar-accent-foreground',
                )}
            >
                <span
                    className="row flex flex-1 items-center justify-start truncate text-sm"
                    onClick={() => selectItem(node.data.id)}
                >
                    <span ref={dragHandle} className="cursor-grab px-2 opacity-40">
                        ⠿
                    </span>
                    <ItemKindIcon kind={itemKind} />
                    {node.data.name}
                </span>
                {hasChildren ? (
                    <TreeChevron node={node} />
                ) : (
                    <span className="size-6 shrink-0" />
                )}
            </div>
        </ItemContextMenu>
    );
}
