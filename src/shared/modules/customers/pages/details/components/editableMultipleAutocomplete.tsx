import { useEffect, useRef, useState } from "react";
import { IconButton } from "@mui/material";
import {
  Control,
  FieldErrors,
  FieldValues,
  Path,
  useWatch,
} from "react-hook-form";

import { IAutoCompleteUIOptions } from "@/shared/ui/autoCompleteUI";
import { AutocompleteMultipleUI } from "@/shared/ui/autocompleteMultipleUI";
import { FormField } from "@/shared/ui/formField";
import { PopoverCol } from "@/shared/ui/popoverCol";
import { ICONS } from "@/shared/constants/icons";
import { editableRowClassName } from "@/shared/ui/editableRow";

type Option = IAutoCompleteUIOptions<string, number>;

interface IEditableMultipleAutocompleteProps<
  T extends FieldValues,
  K extends Path<T>,
  TTransformedValues extends FieldValues = T,
> {
  label: string;
  value?: Option[] | null;
  name: K;
  control: Control<T, any, TTransformedValues>;
  errors: FieldErrors<T>;
  options: Option[];
  disabled?: boolean;
  className?: string;
}

export function EditableMultipleAutocomplete<
  T extends FieldValues,
  K extends Path<T>,
  TTransformedValues extends FieldValues = T,
>({
  label,
  value,
  name,
  control,
  errors,
  options,
  disabled = false,
  className = "",
}: IEditableMultipleAutocompleteProps<T, K, TTransformedValues>) {
  const [isEditing, setIsEditing] = useState(false);
  const editContainerRef = useRef<HTMLDivElement>(null);
  const watchedValue = useWatch({ control, name });
  const selectedOptions =
    ((watchedValue !== undefined ? watchedValue : value) as Option[] | null) ??
    [];
  const displayText = selectedOptions.length
    ? selectedOptions.map((option) => option.label).join("، ")
    : "-";

  useEffect(() => {
    if (!isEditing) return;

    const handleDocumentMouseDown = (event: MouseEvent) => {
      if (!editContainerRef.current?.contains(event.target as Node)) {
        setIsEditing(false);
      }
    };

    document.addEventListener("click", handleDocumentMouseDown);

    return () => {
      document.removeEventListener("click", handleDocumentMouseDown);
    };
  }, [isEditing]);

  if (!isEditing) {
    return (
      <div
        className={editableRowClassName(disabled, className)}
        onClick={() => {
          if (disabled) return;

          setIsEditing(true);
        }}
      >
        <p className="text-gray-500 text-sm w-48">{label}:</p>
        <div className="flex-1 flex items-center justify-between border-b border-dashed border-gray-300 min-h-10 px-2 rounded transition-colors">
          <p className="text-sm flex-1">
            <PopoverCol title={displayText} maxLengthValue={20} />
          </p>
          {!disabled && (
            <IconButton
              size="small"
              className="opacity-0 group-hover:opacity-100 transition-opacity"
              onClick={(event) => {
                event.stopPropagation();
                setIsEditing(true);
              }}
            >
              <ICONS.Edit size={15} />
            </IconButton>
          )}
        </div>
      </div>
    );
  }

  return (
    <div
      ref={editContainerRef}
      className={`flex items-center gap-1 ${className}`}
    >
      <p className="text-gray-500 text-sm w-36">{label}:</p>
      <div className="w-full">
        <FormField
          control={control}
          name={name}
          errors={errors}
          renderField={(field) => (
            <AutocompleteMultipleUI
              {...field}
              label=""
              selectOption={options}
              value={(field.value as Option[]) ?? []}
              onChange={(nextOptions) => {
                field.onChange(nextOptions);
              }}
              limitTags={3}
              disabled={disabled}
            />
          )}
        />
      </div>
    </div>
  );
}
