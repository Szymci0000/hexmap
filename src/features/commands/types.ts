import type { Item, ItemId } from '@/features/items/types/item';

import type {
    CreateItemResult,
    DeleteItemResult,
    ItemMoveResult,
    ItemPatchContentCommand,
    ItemCreateCommand,
    ItemDeleteCommand,
    ItemMoveCommand,
    ItemUpdateCommand,
    NoteUpdateContentCommand,
    PatchItemContentResult,
    UpdateItemResult,
    UpdateNoteContentResult,
} from './commands';
import type { HistoryEntry as BaseHistoryEntry } from './entry';

export type {
    CreateItemResult,
    DeleteItemResult,
    ItemMoveResult,
    PatchItemContentResult,
    UpdateItemResult,
    UpdateNoteContentResult,
} from './commands';

export type AppCommand =
    | ItemCreateCommand
    | ItemDeleteCommand
    | ItemUpdateCommand
    | ItemMoveCommand
    | NoteUpdateContentCommand
    | ItemPatchContentCommand;

export type UpdateItemInput = {
    id: ItemId;
    patch: Partial<Pick<Item, 'title' | 'kind' | 'content'>>;
};

export type CommandResult =
    | CreateItemResult
    | DeleteItemResult
    | UpdateItemResult
    | ItemMoveResult
    | UpdateNoteContentResult
    | PatchItemContentResult;

export type DeleteSubtreeSnapshot = DeleteItemResult;

export type HistoryEntry = BaseHistoryEntry<AppCommand, CommandResult>;
