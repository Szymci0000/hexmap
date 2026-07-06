/** Shared outline styles for map highlights (hover / selection / cell). */
export const HIGHLIGHT_STYLES = {
    /** Persistent outline on the currently selected item. */
    selected: { color: '#006fff', width: 2 },
    /** Transient outline on the hovered item. */
    hover: { color: '#03f5ff', width: 1 },
    /** Transient outline on a hovered empty cell (drawn by HoverLayer). */
    cell: { color: '#03f5ff', width: 1 },
     /** Drop target while dragging onto a valid cell. */
     dropValid: { color: '#22c55e', width: 2 },
     /** Drop target while dragging onto an invalid cell. */
     dropInvalid: { color: '#ef4444', width: 2 },
} as const;
