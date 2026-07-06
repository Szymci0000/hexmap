import type { ChildIdsMap, Item, ItemId } from "@/features/items/types/item";
import { ROOT_CHILDREN_KEY } from "@/features/items/types/item";

export type ItemTreeNode = {
    id: ItemId;
    name: string;
    children?: ItemTreeNode[];
};

export function flatToTree(
    itemsById: Record<ItemId, Item>,
    childIds: ChildIdsMap,
): ItemTreeNode[] {
    function build(id: ItemId): ItemTreeNode | null {
        const item = itemsById[id];
        if (!item) return null;

        const children = (childIds[id] ?? [])
            .map(build)
            .filter((node): node is ItemTreeNode => node !== null);

        return {
            id: item.id,
            name: item.title,
            ...(children.length > 0 ? { children } : {}),
        };
    }

    return (childIds[ROOT_CHILDREN_KEY] ?? [])
        .map((id) => build(id))
        .filter((node): node is ItemTreeNode => node !== null);
}
