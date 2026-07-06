import { ChevronRight } from 'lucide-react';
import type { NodeApi } from 'react-arborist';

import type { ItemTreeNode } from '@/features/items/lib/tree-data';
import { cn } from '@/shared/lib/utils';

type TreeChevronProps = {
    node: NodeApi<ItemTreeNode>;
};

export function TreeChevron({ node }: TreeChevronProps) {
    return (
        <button
            type="button"
            className="cursor-pointer rounded-sm border border-transparent p-1 hover:border-secondary"
            onClick={(e) => {
                e.stopPropagation();
                node.toggle();
            }}
        >
            <ChevronRight
                className={cn('size-4 transition-transform', node.isOpen && 'rotate-90')}
            />
        </button>
    );
}
