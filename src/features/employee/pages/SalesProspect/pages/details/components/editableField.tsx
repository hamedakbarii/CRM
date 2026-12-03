// shared/ui/editableField/index.tsx
import { useState } from "react";
import { TextFieldUI } from "@/shared/ui/textFieldUI";
import { FormField } from "@/shared/ui/formField";
import {
  Control,
  FieldErrors,
  FieldValues,
  Path,
  useWatch,
} from "react-hook-form";
import { IconButton } from "@mui/material";
import { ICONS } from "@/shared/constants/icons";
import { toPersianDigits } from "@/shared/lib/helper/dateTimeHelper";
import { editableRowClassName } from "@/shared/ui/editableRow";

interface IEditableFieldProps<
  T extends FieldValues,
  K extends Path<T>,
  TTransformedValues extends FieldValues = T,
> {
  label: string;
  value: string | number | undefined;
  name: K;
  control: Control<T, any, TTransformedValues>;
  errors: FieldErrors<T>;
  type?: string;
  placeholder?: string;
  disabled?: boolean;
  formatDisplayValue?: (value: string | number) => string;
}

export function EditableField<
  T extends FieldValues,
  K extends Path<T>,
  TTransformedValues extends FieldValues = T,
>({
  label,
  value,
  name,
  control,
  errors,
  type = "text",
  placeholder = "مقدار را وارد کنید",
  disabled = false,
  formatDisplayValue,
}: IEditableFieldProps<T, K, TTransformedValues>) {
  const [isEditing, setIsEditing] = useState(false);
  const watchedValue = useWatch({ control, name });
  const displayValue = watchedValue !== undefined ? watchedValue : value;
  const formattedDisplayValue =
    displayValue !== undefined &&
    displayValue !== null &&
    displayValue !== "" &&
    formatDisplayValue
      ? formatDisplayValue(displayValue)
      : displayValue;

  if (!isEditing) {
    return (
      <div
        className={editableRowClassName(disabled)}
        onClick={() => {
          if (disabled) return;

          setIsEditing(true);
        }}
      >
        <p className="text-gray-500 text-sm w-48">{label}</p>
        <div className="flex-1 flex items-center justify-between border-b border-dashed border-gray-300 min-h-10 px-2 rounded">
          <p className="text-sm flex-1">
            {displayValue !== undefined &&
            displayValue !== null &&
            displayValue !== ""
              ? toPersianDigits(formattedDisplayValue as string | number)
              : "-"}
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
    <div className="flex items-center gap-1">
      <p className="text-gray-500 text-sm w-36">{label}</p>
      <FormField
        control={control}
        name={name}
        errors={errors}
        renderField={(field) => (
          <TextFieldUI
            {...field}
            fullWidth
            label=""
            type={type}
            placeholder={placeholder}
            onBlur={() => setIsEditing(false)}
            autoFocus
            disabled={disabled}
          />
        )}
      />
    </div>
  );
}
