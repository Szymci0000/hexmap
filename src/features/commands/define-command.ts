import type { HistoryEntry } from './entry';

export interface CommandDefinition<
    TType extends string,
    TCommand extends { type: TType },
    TResult,
> {
    type: TType;
    run: (command: TCommand) => TResult;
    undo: (result: TResult) => void;
    /** Restore a previously undone step without re-running `run` (e.g. preserve ids). */
    redo?: (command: TCommand, result: TResult) => void;
    /** Return true when `next` was merged into `top` (in-place). */
    coalesceHistory?: (
        top: HistoryEntry<TCommand, TResult>,
        next: HistoryEntry<TCommand, TResult>,
        withinCoalesceWindow: boolean,
    ) => boolean;
}

export function defineCommand<
    TType extends string,
    TCommand extends { type: TType },
    TResult,
>(definition: CommandDefinition<TType, TCommand, TResult>) {
    return definition;
}
