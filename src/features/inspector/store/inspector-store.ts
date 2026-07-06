import { create } from 'zustand';

import { useItemsStore, type ItemId } from '@/features/items';
import { terrainImageCategories } from '@/features/map/lib/terrain-images';

const defaultTerrainImageCategoryId = terrainImageCategories[0]?.id ?? '';

type InspectorState = {
    open: boolean;
    terrainImageCategoryId: string;
    openInspector: (itemId: ItemId) => void;
    closeInspector: () => void;
    setTerrainImageCategoryId: (id: string) => void;
};

export const useInspectorStore = create<InspectorState>((set) => ({
    open: false,
    terrainImageCategoryId: defaultTerrainImageCategoryId,
    openInspector: (itemId) => {
        useItemsStore.getState().selectItem(itemId);
        set({ open: true });
    },
    closeInspector: () => set({ open: false }),
    setTerrainImageCategoryId: (id) => set({ terrainImageCategoryId: id }),
}));

export function openInspector(itemId: ItemId) {
    useInspectorStore.getState().openInspector(itemId);
}
