export type HistoryEntry<TCommand = unknown, TResult = unknown> = {
    command: TCommand;
    result: TResult;
};
