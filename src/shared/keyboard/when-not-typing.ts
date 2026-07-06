export function whenNotTyping(_e: KeyboardEvent): boolean {
    const el = document.activeElement;
    if (!el) return true;

    const tag = el.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return false;
    if ((el as HTMLElement).isContentEditable) return false;

    return true;
}
