import type { AppCommand, CommandResult, HistoryEntry } from './types';
import { redoEntry, run, tryCoalesceHistory, undoEntry } from './registry';

const undoStack: HistoryEntry[] = [];
const redoStack: HistoryEntry[] = [];
const MAX_HISTORY = 100;
/** Merge typing into one undo step only while keystrokes stay within this window. */
const CONTENT_COALESCE_MS = 750;
let lastContentPushAt = 0;

function pushHistory(entry: HistoryEntry): void {
    const top = undoStack[undoStack.length - 1];
    const now = Date.now();
    const withinCoalesceWindow = now - lastContentPushAt < CONTENT_COALESCE_MS;

    if (tryCoalesceHistory(top, entry, withinCoalesceWindow)) {
        lastContentPushAt = now;
        redoStack.length = 0;
        return;
    }

    undoStack.push(entry);
    if (undoStack.length > MAX_HISTORY) undoStack.shift();
    if (entry.command.type === 'note.updateContent' ||
        entry.command.type === 'item.patchContent') {
        lastContentPushAt = now;
    }
    redoStack.length = 0;
}

export function execute(command: AppCommand): CommandResult {
    const result = run(command);
    pushHistory({ command, result });
    return result;
}

export function undo(): boolean {
    const entry = undoStack.pop();
    if (!entry) return false;

    undoEntry(entry);
    redoStack.push(entry);
    return true;
}

export function redo(): boolean {
    const entry = redoStack.pop();
    if (!entry) return false;

    redoEntry(entry);
    undoStack.push(entry);
    return true;
}

export function canUndo(): boolean {
    return undoStack.length > 0;
}

export function canRedo(): boolean {
    return redoStack.length > 0;
}
