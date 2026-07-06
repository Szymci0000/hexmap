import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/shared/ui/select';
import { terrainImageCategories } from '@/features/map/lib/terrain-images';
import { useInspectorStore } from '../store/inspector-store';

export function HexImagePicker({
    onChange,
}: {
    value?: string;
    onChange: (image: string) => void;
}) {
    const activeCategoryId = useInspectorStore((s) => s.terrainImageCategoryId);
    const setActiveCategoryId = useInspectorStore((s) => s.setTerrainImageCategoryId);

    const activeCategory =
        terrainImageCategories.find((category) => category.id === activeCategoryId) ??
        terrainImageCategories[0];

    return (
        <>
            {terrainImageCategories.length > 1 && (
                <Select
                    value={activeCategoryId}
                    onValueChange={(value) => {
                        if (value != null) setActiveCategoryId(value);
                    }}
                >
                    <SelectTrigger className="w-full">
                        <SelectValue placeholder="Choose a category" />
                    </SelectTrigger>
                    <SelectContent>
                        {terrainImageCategories.map((category) => (
                            <SelectItem key={category.id} value={category.id}>
                                {category.name} ({category.images.length})
                            </SelectItem>
                        ))}
                    </SelectContent>
                </Select>
            )}

            <div className="grid max-h-64 grid-cols-4 gap-2 overflow-y-auto">
                <button
                    type="button"
                    title="No image"
                    onClick={() => onChange('')}
                    className="flex aspect-square items-center justify-center rounded-md border text-xs text-muted-foreground hover:bg-accent"
                >
                    None
                </button>
                {activeCategory?.images.map((img) => (
                    <button
                        key={`${activeCategory.id}/${img.id}`}
                        type="button"
                        title={img.name}
                        onClick={() => onChange(img.url)}
                        className="aspect-square overflow-hidden rounded-md border hover:ring-2 hover:ring-ring bg-white"
                    >
                        <img
                            src={img.url}
                            alt={img.name}
                            className="h-full w-full object-cover"
                            loading="lazy"
                        />
                    </button>
                ))}
            </div>
        </>
    );
}