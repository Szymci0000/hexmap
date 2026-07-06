import { $getRoot, $getSelection, $isRangeSelection } from 'lexical';

export function isInTitleLine(): boolean {
    const selection = $getSelection();
    if (!$isRangeSelection(selection)) return false;
    const top = selection.anchor.getNode().getTopLevelElementOrThrow();
    return top === $getRoot().getFirstChild();
}
