import { ItemsTree } from '@/features/items';
import { Hexagon as HexIcon } from 'lucide-react';
import {
    Sidebar as SidebarPanel,
    SidebarContent,
    SidebarFooter,
    SidebarGroup,
    SidebarGroupLabel,
    SidebarHeader,
} from '@/shared/ui/sidebar';

export function Sidebar() {
    return (
        <SidebarPanel collapsible="none" className="min-h-0">
            <SidebarHeader className="border-b p-5">
                <div className="flex gap-1">
                    <HexIcon className="inline" /> Hexmap
                </div>
            </SidebarHeader>
            <SidebarContent>
                <SidebarGroup className="min-h-0 flex-1">
                    <SidebarGroupLabel>Notes</SidebarGroupLabel>
                    <ItemsTree />
                </SidebarGroup>
            </SidebarContent>
            <SidebarFooter />
        </SidebarPanel>
    );
}
