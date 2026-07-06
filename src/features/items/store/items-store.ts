import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';

import type { DeleteSubtreeSnapshot } from '@/features/commands';
import type { ChildIdsMap, Item, ItemId, ItemInput } from '@/features/items/types/item';
import { ROOT_CHILDREN_KEY } from '@/features/items/types/item';
import {
    collectSubtreeIds,
    createId,
    deduplicateSiblingItems,
    isDescendantOf,
    now,
    parentKey,
    removeFromChildList,
    removeSubtree,
    resolveOpenableId,
} from './items-helpers';
import { seedInitialItems } from './seed-data';

type ItemsState = {
    itemsById: Record<ItemId, Item>;
    childIds: ChildIdsMap;
    selectedId: ItemId | null;
    openedId: ItemId | null;

    createItem: (input: ItemInput) => ItemId;
    updateItem: (id: ItemId, patch: Partial<Omit<Item, 'id' | 'createdAt'>>) => void;
    deleteItem: (id: ItemId) => void;
    deleteItemSubtree: (id: ItemId) => void;
    restoreDeletedSubtree: (snapshot: DeleteSubtreeSnapshot) => void;
    selectItem: (id: ItemId | null) => void;
    openItem: (id: ItemId | null) => void;

    getItem: (id: ItemId) => Item | undefined;
    getChildren: (parentId: ItemId | null) => Item[];
    moveItems: (dragIds: ItemId[], parentId: ItemId | null, index: number) => void;
};

type PersistedItemsState = Pick<ItemsState, 'itemsById' | 'childIds'>;

export const useItemsStore = create<ItemsState>()(
    persist<ItemsState, [], [], PersistedItemsState>(
        (set, get) => ({
            itemsById: {},
            childIds: { [ROOT_CHILDREN_KEY]: [] },
            selectedId: null,
            openedId: null,

            createItem: (input) => {
                const id = createId();
                const timestamp = now();
                const item: Item = {
                    ...input,
                    id,
                    createdAt: timestamp,
                    updatedAt: timestamp,
                };
                const key = parentKey(item.parentId);

                set((state) => ({
                    itemsById: { ...state.itemsById, [id]: item },
                    childIds: {
                        ...state.childIds,
                        [key]: [...(state.childIds[key] ?? []), id],
                    },
                }));
                return id;
            },

            updateItem: (id, patch) => {
                set((state) => {
                    const existing = state.itemsById[id];
                    if (!existing) return state;
                    const updated: Item = {
                        ...existing,
                        ...patch,
                        id: existing.id,
                        kind: existing.kind,
                        createdAt: existing.createdAt,
                        updatedAt: now(),
                    };
                    return {
                        itemsById: { ...state.itemsById, [id]: updated },
                    };
                });
            },

            deleteItem: (id) => {
                set((state) => {
                    const item = state.itemsById[id];
                    if (!item) return state;

                    const childIds = { ...state.childIds };
                    const nextItems = { ...state.itemsById };

                    removeFromChildList(childIds, parentKey(item.parentId), id);

                    const orphanedChildIds = childIds[id] ?? [];
                    for (const childId of orphanedChildIds) {
                        const child = nextItems[childId];
                        if (child) {
                            nextItems[childId] = { ...child, parentId: undefined, updatedAt: now() };
                        }
                    }

                    childIds[ROOT_CHILDREN_KEY] = [
                        ...(childIds[ROOT_CHILDREN_KEY] ?? []),
                        ...orphanedChildIds,
                    ];
                    delete childIds[id];
                    delete nextItems[id];

                    return {
                        itemsById: nextItems,
                        childIds,
                        selectedId: state.selectedId === id ? null : state.selectedId,
                        openedId: state.openedId === id ? null : state.openedId,
                    };
                });
            },

            deleteItemSubtree: (id) => {
                set((state) => {
                    const item = state.itemsById[id];
                    if (!item) return state;

                    const itemsById = { ...state.itemsById };
                    const childIds = { ...state.childIds };

                    const removedIds = new Set(collectSubtreeIds(id, childIds));
                    removeSubtree(itemsById, childIds, id);

                    const selectedId =
                        state.selectedId && removedIds.has(state.selectedId)
                            ? null
                            : state.selectedId;

                    const openedId =
                        state.openedId && removedIds.has(state.openedId)
                            ? null
                            : state.openedId;

                    return { itemsById, childIds, selectedId, openedId };
                });
            },

            restoreDeletedSubtree: (snapshot) => {
                set((state) => {
                    const {
                        rootId,
                        parentKey: snapshotParentKey,
                        indexInParent,
                        itemsById: restoredItems,
                        childIds: restoredChildIds,
                    } = snapshot;

                    const itemsById = { ...state.itemsById, ...restoredItems };
                    const childIds: ChildIdsMap = { ...state.childIds, ...restoredChildIds };

                    const siblings = [...(childIds[snapshotParentKey] ?? [])];
                    siblings.splice(indexInParent, 0, rootId);
                    childIds[snapshotParentKey] = siblings;

                    return { itemsById, childIds };
                });
            },

            selectItem: (id) =>
                set((state) => {
                    if (id === null || !state.itemsById[id]) {
                        return { selectedId: null };
                    }
                    const openable = resolveOpenableId(state.itemsById, state.itemsById[id]);
                    return {
                        selectedId: id,
                        openedId: openable ?? state.openedId,
                    };
                }),

            openItem: (id) =>
                set((state) => ({
                    openedId: id === null || state.itemsById[id] ? id : null,
                })),

            getItem: (id) => get().itemsById[id],

            getChildren: (parentId) => {
                const key = parentKey(parentId);
                return (get().childIds[key] ?? [])
                    .map((id) => get().itemsById[id])
                    .filter(Boolean);
            },

            moveItems: (dragIds, parentId, index) => {
                set((state) => {
                    if (dragIds.length === 0) return state;

                    const itemsById = { ...state.itemsById };
                    const childIds = { ...state.childIds };
                    const dragSet = new Set(dragIds);
                    const targetKey = parentKey(parentId);

                    if (dragIds.some((id) => !itemsById[id])) return state;

                    if (
                        parentId &&
                        dragIds.some(
                            (id) => id === parentId || isDescendantOf(itemsById, id, parentId),
                        )
                    ) {
                        return state;
                    }

                    for (const id of dragIds) {
                        removeFromChildList(childIds, parentKey(itemsById[id].parentId), id);
                    }

                    const siblings = (childIds[targetKey] ?? []).filter((id) => !dragSet.has(id));
                    childIds[targetKey] = [
                        ...siblings.slice(0, index),
                        ...dragIds,
                        ...siblings.slice(index),
                    ];

                    for (const id of dragIds) {
                        itemsById[id] = {
                            ...itemsById[id],
                            parentId: parentId ?? undefined,
                            updatedAt: now(),
                        };
                    }

                    return { itemsById, childIds };
                });
            },
        }),
        {
            name: 'hexmap-items',
            storage: createJSONStorage(() => localStorage),
            partialize: (state): PersistedItemsState => ({
                itemsById: state.itemsById,
                childIds: state.childIds,
            }),
            onRehydrateStorage: () => (state: PersistedItemsState | undefined) => {
                queueMicrotask(() => {
                    if (state) {
                        const deduped = deduplicateSiblingItems(state.itemsById, state.childIds);

                        if (deduped.changed) {
                            useItemsStore.setState({
                                itemsById: deduped.itemsById,
                                childIds: deduped.childIds,
                            });
                        }
                    }

                    if (Object.keys(useItemsStore.getState().itemsById).length === 0) {
                        seedInitialItems(useItemsStore.getState().createItem);
                    }

                    const { selectedId, openedId, itemsById } = useItemsStore.getState();
                    if (selectedId && !itemsById[selectedId]) {
                        useItemsStore.setState({ selectedId: null });
                    }
                    if (openedId && !itemsById[openedId]) {
                        useItemsStore.setState({ openedId: null });
                    }
                });
            },
        },
    ),
);
