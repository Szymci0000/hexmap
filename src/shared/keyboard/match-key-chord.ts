export type KeyChord = {
    key: string;
    mod?: boolean;
    shift?: boolean;
    alt?: boolean;
};

export function isModKey(e: KeyboardEvent): boolean {
    return e.metaKey || e.ctrlKey;
}

export function matchKeyChord(e: KeyboardEvent, chord: KeyChord): boolean {
    if (e.key.toLowerCase() !== chord.key.toLowerCase()) return false;
    if (Boolean(chord.mod) !== isModKey(e)) return false;
    if (Boolean(chord.shift) !== e.shiftKey) return false;
    if (Boolean(chord.alt) !== e.altKey) return false;
    return true;
}
