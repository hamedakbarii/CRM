// shared/ui/editableField/index.tsx
import { useState } from "react";
import { TextFieldUI } from "@/shared/ui/textFieldUI";
import { FormField } from "@/shared/ui/formField";
import { Control, FieldErrors, useWatch } from "react-hook-form";
import { toPersianDigits } from "@/shared/lib/helper/dateTimeHelper";

interface IEditableFieldProps {
  label: string;
  value: string | number | undefined;
  name: string;
  control: Control<any>;
  errors: FieldErrors<any>;
  type?: string;
  placeholder?: string;
  disabled?: boolean;
  formatDisplayValue?: (value: string | number) => string;
}

export function EditableField({
  label,
  value,
  name,
  control,
  errors,
  type = "text",
  placeholder = "مقدار را وارد کنید",
  disabled = false,
  formatDisplayValue,
}: IEditableFieldProps) {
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
        className={`flex items-center gap-1 cursor-pointer ${disabled ? "hover:bg-gray-100" : ""} p-1 rounded transition-colors`}
        onClick={() => {
          if (disabled) return;

          setIsEditing(true);
        }}
      >
        <p className="text-gray-500 text-sm w-36">{label}</p>
        <p className="text-sm flex-1 border-b border-dashed border-gray-300 min-h-10 flex items-center">
          {displayValue !== undefined &&
          displayValue !== null &&
          displayValue !== ""
            ? toPersianDigits(formattedDisplayValue as string | number)
            : "-"}
        </p>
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
