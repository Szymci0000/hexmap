type LexicalJson = {
    root?: {
        children?: unknown[];
    };
};

/** Lexical requires root to have at least one child block. */
export function isValidLexicalContent(content: unknown): content is LexicalJson {
    if (content == null) return false;

    let parsed: LexicalJson;
    if (typeof content === 'string') {
        try {
            parsed = JSON.parse(content) as LexicalJson;
        } catch {
            return false;
        }
    } else if (typeof content === 'object') {
        parsed = content as LexicalJson;
    } else {
        return false;
    }

    return Array.isArray(parsed.root?.children) && parsed.root.children.length > 0;
}

export function serializeInitialEditorState(content: unknown): string | undefined {
    if (!isValidLexicalContent(content)) return undefined;
    return typeof content === 'string' ? content : JSON.stringify(content);
}

export function serializeLexicalContent(content: unknown): string | null {
    if (!isValidLexicalContent(content)) return null;
    return typeof content === 'string' ? content : JSON.stringify(content);
}
