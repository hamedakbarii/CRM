// shared/ui/editableField/index.tsx
import { useState } from "react";
import { TextFieldUI } from "@/shared/ui/textFieldUI";
import { FormField } from "@/shared/ui/formField";
import { Control, FieldErrors } from "react-hook-form";
import { toPersianDigits } from "@/shared/lib/helper/dateTimeHelper";

interface IEditableFieldProps {
  label: string;
  value: string | number | undefined;
  name: string;
  control: Control<any>;
  errors: FieldErrors<any>;
  type?: string;
  placeholder?: string;
}

export function EditableField({
  label,
  value,
  name,
  control,
  errors,
  type = "text",
  placeholder = "مقدار را وارد کنید",
}: IEditableFieldProps) {
  const [isEditing, setIsEditing] = useState(false);

  // const formatNumber = (val: string | number | undefined): string => {
  //   if (val === undefined || val === null || val === "") return "-";

  //   const num = typeof val === "number" ? val : Number(val);
  //   if (!isNaN(num) && (typeof val === "number" || val.trim() !== "")) {
  //     return num.toLocaleString("fa-IR");
  //   }
  //   return val.toString();
  // };

  // const displayValue = value ? formatNumber(value) : "-";

  if (!isEditing) {
    return (
      <div
        className="flex items-center gap-1 cursor-pointer hover:bg-gray-100 p-1 rounded transition-colors"
        onClick={() => setIsEditing(true)}
      >
        <p className="text-gray-500 text-sm w-36">{label}:</p>
        <p className="text-sm flex-1 border-b border-dashed border-gray-300 min-h-[40px] flex items-center">
          {value ? toPersianDigits(value!) : "-"}
        </p>
      </div>
    );
  }

  return (
    <div className="flex items-center gap-1">
      <p className="text-gray-500 text-sm w-36">{label}:</p>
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
          />
        )}
      />
    </div>
  );
}
