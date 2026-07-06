import { Button } from "@/shared/ui/button";
import { Input } from "@/shared/ui/input";
import { Popover, PopoverContent, PopoverTrigger } from "@/shared/ui/popover";
import { Icon } from "@iconify/react";
import { useEffect, useState } from "react";
import { X } from "lucide-react";
import { searchIcons } from "../lib/search-icons";
import { Skeleton } from "@/shared/ui/skeleton";
import { fetchIconSets, fetchSetIcons, type IconSet } from "../lib/icon-collections";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/shared/ui/select";
import { IconGrid } from "./IconGrid";

const DEFAULT_SET = "game-icons"; // what "open → lists icons" browses

export function IconPicker(
    { value, onChange }: {
        value?: string
        onChange: (icon: string) => void;
    }
) {
    const [open, setOpen] = useState(false);
    const [query, setQuery] = useState("");
    const [activeSet, setActiveSet] = useState<string>(DEFAULT_SET);

    const [sets, setSets] = useState<IconSet[]>([]);
    const [icons, setIcons] = useState<string[]>([]);
    const [status, setStatus] = useState<"loading" | "done" | "error">("loading");

    // Load the list of icon sets once (for the dropdown options).
    useEffect(() => {
        const controller = new AbortController();
        fetchIconSets(controller.signal)
            .then(setSets)
            .catch((err) => {
                if (err.name !== "AbortError") console.error(err);
            });
        return () => controller.abort();
    }, []);

    // Single source of truth: derive the visible icons from query + activeSet.
    // - query typed → search across all icons (set selector is hidden)
    // - query empty → browse the active set
    useEffect(() => {
        const controller = new AbortController();
        const trimmed = query.trim();
        setStatus("loading");

        const load = () =>
            (trimmed
                ? searchIcons(trimmed, 64, controller.signal)
                : fetchSetIcons(activeSet, controller.signal)
            )
                .then((list) => {
                    setIcons(list);
                    setStatus("done");
                })
                .catch((err) => {
                    if (err.name !== "AbortError") {
                        console.error(err);
                        setStatus("error");
                    }
                });

        // Debounce typing; browsing / switching sets loads immediately.
        const timer = setTimeout(load, trimmed ? 250 : 0);
        return () => {
            clearTimeout(timer);
            controller.abort();
        };
    }, [query, activeSet]);

    return (
        <Popover open={open} onOpenChange={setOpen}>
            <PopoverTrigger render={<Button variant="outline" size="sm" />} >
                {value ? (
                    <>
                        <Icon icon={value} width={18} height={18} />
                        <span className="max-w-32 truncate">{value.split(':')[1]}</span>
                    </>
                ) : (
                    "Pick icon"
                )}
            </PopoverTrigger>
            <PopoverContent align="start" className="w-72">
                {/* Search box on top: typing searches across all icons. */}
                <div className="flex items-center gap-1">
                    <Input
                        autoFocus
                        placeholder="Search all icons…"
                        value={query}
                        onChange={(e) => setQuery(e.target.value)}
                    />
                    <button
                        type="button"
                        title="Clear search"
                        disabled={query === ""}
                        onClick={() => setQuery("")}
                        className="flex size-8 shrink-0 items-center justify-center rounded-md text-muted-foreground hover:bg-accent disabled:opacity-30"
                    >
                        <X className="size-4" />
                    </button>
                </div>

                {/* Set selector: only while not searching. */}
                {query.trim() === "" && (
                    <Select
                        value={activeSet}
                        onValueChange={(value) => {
                            if (value != null) setActiveSet(value);
                        }}
                    >
                        <SelectTrigger className="w-full">
                            <SelectValue placeholder="Choose an icon set" />
                        </SelectTrigger>
                        <SelectContent>
                            {sets.map((s) => (
                                <SelectItem key={s.prefix} value={s.prefix}>
                                    {s.name} ({s.total})
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                )}

                {status === "loading" && (
                    <div className="grid grid-cols-6 gap-1">
                        {Array.from({ length: 18 }).map((_, i) => (
                            <Skeleton key={i} className="aspect-square rounded-md" />
                        ))}
                    </div>
                )}

                {status === "error" && (
                    <p className="py-6 text-center text-xs text-destructive">
                        Failed to load icons. Try again.
                    </p>
                )}

                {status === "done" && icons.length === 0 && (
                    <p className="py-6 text-center text-xs text-muted-foreground">
                        {query ? `No icons for “${query}”.` : "No icons in this set."}
                    </p>
                )}

                {status === "done" && icons.length > 0 && (
                    <IconGrid
                        icons={icons}
                        onSelect={(name) => {
                            onChange(name);
                            setOpen(false);
                        }}
                    />
                )}
            </PopoverContent>
        </Popover>
    );
}
