// shared/ui/editableAutocomplete/index.tsx
import { useState, useEffect } from "react";
import {
  AutocompleteUI,
  IAutoCompleteUIOptions,
} from "@/shared/ui/autoCompleteUI";
import { FormField } from "@/shared/ui/formField";
import { Control, FieldErrors } from "react-hook-form";
import { IconButton } from "@mui/material";
import { ILoadMoreParams } from "@/shared/constants/types";

interface IEditableAutocompleteProps {
  label: string;
  value: any;
  name: string;
  control: Control<any>;
  errors: FieldErrors<any>;
  options: IAutoCompleteUIOptions<string, number>[];
  onLoadMore?: (params: ILoadMoreParams, signal?: AbortSignal) => Promise<any>;
  getDisplayValue?: (value: any) => string;
  placeholder?: string;
  className?: string;
}

export function EditableAutocomplete({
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
}: IEditableAutocompleteProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [displayText, setDisplayText] = useState<string>("-");

  // به‌روزرسانی متن نمایشی
  useEffect(() => {
    if (value !== undefined && value !== null) {
      const found = options.find((opt) => opt.value === value);
      if (found) {
        // eslint-disable-next-line react-hooks/set-state-in-effect
        setDisplayText(found.label);
      } else if (getDisplayValue) {
        setDisplayText(getDisplayValue(value));
      } else {
        setDisplayText(String(value));
      }
    } else {
      setDisplayText("-");
    }
  }, [value, options, getDisplayValue]);

  if (!isEditing) {
    return (
      <div className={`flex items-center gap-1 group ${className}`}>
        <p className="text-gray-500 text-sm w-36">{label}:</p>
        <div
          className="flex-1 flex items-center justify-between border-b border-dashed border-gray-300 min-h-[40px] cursor-pointer hover:bg-gray-50 px-2 rounded transition-colors"
          onClick={() => setIsEditing(true)}
        >
          <p className="text-sm flex-1">{displayText}</p>
          <IconButton
            size="small"
            className="opacity-0 group-hover:opacity-100 transition-opacity"
            onClick={(e) => {
              e.stopPropagation();
              setIsEditing(true);
            }}
          >
            {/* <EditIcon fontSize="small" /> */}
          </IconButton>
        </div>
      </div>
    );
  }

  return (
    <div className={`flex items-center gap-1 ${className}`}>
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
              autoFocus
            />
          )}
        />
      </div>
    </div>
  );
}
