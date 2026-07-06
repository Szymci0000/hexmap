import { Tree } from 'react-arborist';
import { useEffect, useMemo, useState } from 'react';

import { execute } from '@/features/commands';
import { flatToTree, useItemsStore } from '@/features/items';

import { TreeNode } from './TreeNode';

export function ItemsTree() {
    const itemsById = useItemsStore((s) => s.itemsById);
    const childIds = useItemsStore((s) => s.childIds);
    const [dndRoot, setDndRoot] = useState<HTMLDivElement | null>(null);
    const [size, setSize] = useState({ width: 0, height: 0 });

    useEffect(() => {
        if (!dndRoot) return;
        const observer = new ResizeObserver((entries) => {
            const rect = entries[0]?.contentRect;
            if (rect) setSize({ width: rect.width, height: rect.height });
        });
        observer.observe(dndRoot);
        return () => observer.disconnect();
    }, [dndRoot]);

    const data = useMemo(() => flatToTree(itemsById, childIds), [itemsById, childIds]);
    return (
        <div ref={setDndRoot} className="min-h-0 flex-1 px-2">
            {dndRoot && size.height > 0 ? (
                <Tree
                    dndRootElement={dndRoot}
                    data={data}
                    onMove={({ dragIds, parentId, index }) => {
                        execute({ type: 'item.move', id: dragIds[0], parentId, index });
                    }}
                    idAccessor="id"
                    childrenAccessor={(node) => node.children ?? []}
                    openByDefault
                    width={size.width}
                    height={size.height}
                    indent={16}
                    rowHeight={36}
                >
                    {TreeNode}
                </Tree>
            ) : null}
        </div>
    );
}
