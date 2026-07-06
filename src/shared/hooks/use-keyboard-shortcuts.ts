import { useEffect } from 'react';

import { KEYBINDINGS } from '@/shared/keyboard';
import { matchKeyChord } from '@/shared/keyboard/match-key-chord';

export function useKeyboardShortcuts(): void {
    useEffect(() => {
        function onKeyDown(e: KeyboardEvent) {
            for (const binding of KEYBINDINGS) {
                if (!matchKeyChord(e, binding.chord)) continue;
                if (binding.when && !binding.when(e)) continue;

                e.preventDefault();
                binding.run(e);
                return;
            }
        }

        window.addEventListener('keydown', onKeyDown);
        return () => window.removeEventListener('keydown', onKeyDown);
    }, []);
}
