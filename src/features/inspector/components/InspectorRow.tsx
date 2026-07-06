import type { ReactNode } from "react";

export function InspectorRow({ title, children }: { title: string, children: ReactNode }) {
    return (
        <div className="space-y-2 px-4">
            <h4 className='text-xs font-medium text-muted-foreground'>{title}</h4>
            {children}
        </div>
    )
}