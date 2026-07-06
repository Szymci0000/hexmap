import { useEffect, useRef, type ReactNode } from 'react';
import { XIcon } from 'lucide-react';

import { useItemsStore } from '@/features/items';
import { Button } from '@/shared/ui/button';
import { cn } from '@/shared/lib/utils';

import { isInspectableItem } from '../lib/inspectable';
import { useInspectorStore } from '../store/inspector-store';

const INSPECTOR_WIDTH = '24rem';

export function InspectorSidebar({ children }: { children: ReactNode }) {
    const open = useInspectorStore((s) => s.open);
    const closeInspector = useInspectorStore((s) => s.closeInspector);
    const asideRef = useRef<HTMLElement>(null);
    const selectedItem = useItemsStore((s) => {
        const id = s.selectedId;
        if (!id) return undefined;
        return s.itemsById[id];
    });

    useEffect(() => {
        if (open) return;

        const active = document.activeElement;
        if (active instanceof HTMLElement && asideRef.current?.contains(active)) {
            active.blur();
        }
    }, [open]);

    const handleClose = () => {
        const active = document.activeElement;
        if (active instanceof HTMLElement && asideRef.current?.contains(active)) {
            active.blur();
        }
        closeInspector();
    };

    if (!isInspectableItem(selectedItem)) {
        return null;
    }

    return (
        <aside
            ref={asideRef}
            data-slot="inspector-sidebar"
            data-state={open ? 'open' : 'closed'}
            aria-label="Inspector"
            inert={!open ? true : undefined}
            className={cn(
                'flex h-full shrink-0 flex-col overflow-hidden border-l bg-popover text-popover-foreground transition-[width] duration-200 ease-in-out',
                open ? 'border-border' : 'border-transparent',
            )}
            style={{ width: open ? INSPECTOR_WIDTH : 0 }}
        >
            <div
                className="flex h-full flex-col gap-4 overflow-y-auto"
                style={{ width: INSPECTOR_WIDTH }}
            >
                <div className="relative flex min-h-0 flex-1 flex-col gap-4 pb-4">
                    {children}
                    <Button
                        variant="ghost"
                        className="absolute top-3 right-3"
                        size="icon-sm"
                        onClick={handleClose}
                    >
                        <XIcon />
                        <span className="sr-only">Close inspector</span>
                    </Button>
                </div>
            </div>
        </aside>
    );
}
