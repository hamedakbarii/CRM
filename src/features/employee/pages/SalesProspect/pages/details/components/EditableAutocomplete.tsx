import { useEffect, useRef, useState } from "react";
import {
  AutocompleteUI,
  IAutoCompleteUIOptions,
} from "@/shared/ui/autoCompleteUI";
import { FormField } from "@/shared/ui/formField";
import {
  Control,
  FieldErrors,
  FieldValues,
  Path,
  useWatch,
} from "react-hook-form";
import { IconButton } from "@mui/material";
import { ILoadMoreParams } from "@/shared/constants/types";
import { ICONS } from "@/shared/constants/icons";
import { editableRowClassName } from "@/shared/ui/editableRow";

interface IEditableAutocompleteProps<
  T extends FieldValues,
  K extends Path<T>,
  TTransformedValues extends FieldValues = T,
> {
  label: string;
  value: any;
  name: K;
  control: Control<T, any, TTransformedValues>;
  errors: FieldErrors<T>;
  options: IAutoCompleteUIOptions<string, number>[];
  onLoadMore?: (params: ILoadMoreParams, signal?: AbortSignal) => Promise<any>;
  getDisplayValue?: (value: any) => string;
  placeholder?: string;
  className?: string;
  disabled?: boolean;
}

export function EditableAutocomplete<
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
  onLoadMore,
  getDisplayValue,
  placeholder = "انتخاب کنید",
  className = "",
  disabled = false,
}: IEditableAutocompleteProps<T, K, TTransformedValues>) {
  const [isEditing, setIsEditing] = useState(false);
  const editContainerRef = useRef<HTMLDivElement>(null);
  const watchedValue = useWatch({ control, name });
  const displayValue = watchedValue !== undefined ? watchedValue : value;
  const selectedOption = options?.find(
    (option) => option.value === displayValue,
  );
  const displayText =
    selectedOption?.label ??
    (displayValue !== undefined && displayValue !== null
      ? (getDisplayValue?.(displayValue) ?? String(displayValue))
      : "-");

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
          <p className="text-sm flex-1">{displayText}</p>
          {!disabled && (
            <IconButton
              size="small"
              className="opacity-0 group-hover:opacity-100 transition-opacity"
              onClick={(e) => {
                e.stopPropagation();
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
      <div className="!space-y-1 w-full">
        <FormField
          control={control}
          name={name}
          errors={errors}
          renderField={(field) => (
            <AutocompleteUI
              {...field}
              value={options.find((x) => x.value === field.value) ?? null}
              selectOption={options}
              label=""
              placeholder={placeholder}
              onLoadMore={onLoadMore}
              onChange={(option) => {
                field.onChange(option?.value);
                setIsEditing(false);
              }}
              disabled={disabled}
              autoFocus
            />
          )}
        />
      </div>
    </div>
  );
}
