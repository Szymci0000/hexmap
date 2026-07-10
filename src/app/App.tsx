import { ConfirmDialog } from '@/app/ConfirmDialog';
import { AppLayout } from '@/app/AppLayout';
import { Workspace } from '@/app/Workspace';
import { useKeyboardShortcuts } from '@/shared/hooks/use-keyboard-shortcuts';
import { TooltipProvider } from '@/shared/ui/tooltip';

function App() {
    useKeyboardShortcuts();
    return (
        <TooltipProvider>
            <AppLayout>
                <Workspace />
            </AppLayout>
            <ConfirmDialog />
        </TooltipProvider>
    );
} 

export default App;
