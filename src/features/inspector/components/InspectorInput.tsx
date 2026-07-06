import { InputGroup, InputGroupAddon, InputGroupInput, InputGroupText } from "@/shared/ui/input-group";

export function InspectorInput({
    onBlur,
    onChange,
    placeholder,
    value,
    label,
}: {
    placeholder: string;
    value?: string | null;
    label: string;
    onBlur?: () => void;
    onChange?: (value: string) => void;
}) {
    return (
        <InputGroup>
            <InputGroupAddon className="border-r pr-2">
                <InputGroupText className="text-xs font-medium text-muted-foreground">{label}</InputGroupText>
            </InputGroupAddon>
            <InputGroupInput
                onBlur={onBlur != null ? () => { onBlur(); } : undefined}
                onChange={onChange != null ? (e) => { onChange(e.target.value); } : undefined}
                placeholder={placeholder}
                {...(value != null ? { value } : {})}
                className="pl-2"
            />
        </InputGroup>
    );
}