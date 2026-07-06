import { Sidebar } from '@/features/shell';
import { SidebarInset, SidebarProvider } from '@/shared/ui/sidebar';

const TOP_BAR_HEIGHT = '3rem';

export function AppLayout({ children }: { children: React.ReactNode }) {
    return (
        <SidebarProvider
            className="flex h-svh max-h-svh flex-col overflow-hidden"
            style={{ '--sidebar-top': TOP_BAR_HEIGHT } as React.CSSProperties}
        >
                {/* <TopMenu /> */}
            <div className="flex min-h-0 flex-1 overflow-hidden">
                <Sidebar />
                <SidebarInset className="min-h-0 flex-1 overflow-hidden">{children}</SidebarInset>
            </div>
        </SidebarProvider>
    );
}


