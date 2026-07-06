import { Button } from '@/shared/ui/button';
import {
    Card,
    CardDescription,
    CardFooter,
    CardHeader,
    CardTitle,
} from '@/shared/ui/card';
import { useConfirmStore } from '@/stores/confirm-store';

export function ConfirmDialog() {
    const open = useConfirmStore((s) => s.open);
    const title = useConfirmStore((s) => s.title);
    const description = useConfirmStore((s) => s.description);
    const onConfirm = useConfirmStore((s) => s.onConfirm);
    const closeConfirm = useConfirmStore((s) => s.closeConfirm);

    if (!open) return null;

    function handleConfirm() {
        onConfirm?.();
        closeConfirm();
    }

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
            <Card className="w-full max-w-sm shadow-lg">
                <CardHeader>
                    <CardTitle>{title}</CardTitle>
                    {description ? <CardDescription>{description}</CardDescription> : null}
                </CardHeader>
                <CardFooter className="justify-end gap-2">
                    <Button type="button" variant="outline" onClick={closeConfirm}>
                        Cancel
                    </Button>
                    <Button type="button" variant="destructive" onClick={handleConfirm}>
                        Confirm
                    </Button>
                </CardFooter>
            </Card>
        </div>
    );
}
