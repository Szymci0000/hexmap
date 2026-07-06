export type ItemId = string;

export type ItemKind = 'note' | 'map' | 'hex' | 'token'

export type Item = {
  id: ItemId;
  kind: ItemKind;
  title: string;
  parentId?: ItemId;
  content?: unknown;
  createdAt: number;
  updatedAt: number;
}

export type ItemInput = Omit<Item, 'id' | 'createdAt' | 'updatedAt'>

export type ItemContent = unknown

export type CreateNoteInput = {
  title?: string;
  content?: ItemContent;
  parentId?: ItemId;
};

export const ROOT_CHILDREN_KEY = 'root' as const;
export type ChildIdsMap = Record<ItemId | typeof ROOT_CHILDREN_KEY, ItemId[]>;
