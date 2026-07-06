import {
    itemCreate,
    itemDelete,
    itemMove,
    itemPatchContent,
    itemUpdate,
    noteUpdateContent,
} from './commands';
import type { AppCommand, CommandResult, HistoryEntry } from './types';

const commandHandlers = {
    [itemCreate.type]: itemCreate,
    [itemUpdate.type]: itemUpdate,
    [itemDelete.type]: itemDelete,
    [itemMove.type]: itemMove,
    [noteUpdateContent.type]: noteUpdateContent,
    [itemPatchContent.type]: itemPatchContent,
} as const;

export function getCommandHandler(type: AppCommand['type']) {
    return commandHandlers[type];
}

export function run(command: AppCommand): CommandResult {
    const handler = commandHandlers[command.type];
    return handler.run(command as never) as CommandResult;
}

export function undoEntry(entry: HistoryEntry): void {
    const handler = commandHandlers[entry.command.type];
    handler.undo(entry.result as never);
}

export function redoEntry(entry: HistoryEntry): void {
    const handler = commandHandlers[entry.command.type];
    if (handler.redo) {
        handler.redo(entry.command as never, entry.result as never);
        return;
    }
    const result = run(entry.command);
    entry.result = result;
}

export function tryCoalesceHistory(
    top: HistoryEntry | undefined,
    next: HistoryEntry,
    withinCoalesceWindow: boolean,
): boolean {
    if (!top) return false;

    const handler = commandHandlers[next.command.type];
    return handler.coalesceHistory?.(top as never, next as never, withinCoalesceWindow) ?? false;
}

// Rebuild the captured handler map on HMR: force a full reload if this module
// or any command dependency changes, avoiding stale handler references.
if (import.meta.hot) {
    import.meta.hot.accept(() => {
        import.meta.hot?.invalidate();
    });
}
