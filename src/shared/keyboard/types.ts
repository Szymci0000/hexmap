import type { KeyChord } from './match-key-chord';

export type Keybinding = {
    id: string;
    chord: KeyChord;
    when?: (e: KeyboardEvent) => boolean;
    run: (e: KeyboardEvent) => void;
};
