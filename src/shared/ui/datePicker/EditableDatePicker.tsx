// shared/ui/editableDatePicker/index.tsx
import { useState, useRef, useEffect } from "react";
import {
  Control,
  Controller,
  FieldErrors,
  FieldValues,
  Path,
} from "react-hook-form";
import { DatePickerUI } from "@/shared/ui/datePicker";
import {
  convertISOToDayValue,
  dateObjectToISOString,
} from "@/shared/lib/helper/dateTimeHelper";
import { toPersianDigits } from "@/shared/lib/helper/dateTimeHelper";

interface IEditableDatePickerProps<
  T extends FieldValues,
  K extends Path<T>,
  TTransformedValues extends FieldValues = T,
> {
  label: string;
  value: string | Date | undefined;
  name: K;
  control: Control<T, any, TTransformedValues>;
  errors: FieldErrors<T>;
  placeholder?: string;
  disabled?: boolean;
}

export function EditableDatePicker<
  T extends FieldValues,
  K extends Path<T>,
  TTransformedValues extends FieldValues = T,
>({
  label,
  value,
  name,
  control,
  errors,
  placeholder = "انتخاب تاریخ",
  disabled = false,
}: IEditableDatePickerProps<T, K, TTransformedValues>) {
  const [isEditing, setIsEditing] = useState(false);
  const [selectedDate, setSelectedDate] = useState<string | undefined>(
    value ? new Date(value).toISOString() : undefined,
  );
  const initialValueRef = useRef<string | undefined>(
    value ? new Date(value).toISOString() : undefined,
  );

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setSelectedDate(value ? new Date(value).toISOString() : undefined);
  }, [value]);

  const getDisplayValue = (dateStr?: string): string => {
    if (!dateStr) return "-";
    try {
      const dayValue = convertISOToDayValue(dateStr);
      if (!dayValue) return "-";
      return `${toPersianDigits(dayValue.year)}/${toPersianDigits(dayValue.month)}/${toPersianDigits(dayValue.day)}`;
    } catch {
      return "-";
    }
  };

  const displayValue = getDisplayValue(selectedDate);

  // شروع ویرایش
  const handleStartEdit = () => {
    if (disabled) return;
    const normalizedValue = value ? new Date(value).toISOString() : undefined;
    initialValueRef.current = normalizedValue;
    setSelectedDate(normalizedValue);
    setIsEditing(true);
  };

  // لغو ویرایش
  const handleCancelEdit = () => {
    setSelectedDate(initialValueRef.current);
    setIsEditing(false);
  };

  if (!isEditing) {
    return (
      <div
        className="flex items-center gap-1 cursor-pointer hover:bg-gray-100 p-1 rounded transition-colors"
        onClick={handleStartEdit}
      >
        <p className="text-gray-500 text-sm w-36">{label}:</p>
        <p className="text-sm flex-1 border-b border-dashed border-gray-300 min-h-[40px] flex items-center">
          {displayValue}
        </p>
      </div>
    );
  }

  return (
    <div className="flex items-center gap-1">
      <p className="text-gray-500 text-sm w-36">{label}:</p>
      <div className="flex-1 relative">
        <Controller
          name={name}
          control={control}
          render={({ field }) => {
            const dayValue = selectedDate
              ? convertISOToDayValue(selectedDate)
              : null;

            return (
              <DatePickerUI
                value={dayValue}
                onChange={(val) => {
                  let newValue: string | undefined;

                  if (val && !Array.isArray(val) && "year" in val) {
                    newValue = dateObjectToISOString(val);
                  } else {
                    newValue = undefined;
                  }

                  // به‌روزرسانی local state
                  setSelectedDate(newValue);

                  // به‌روزرسانی فرم
                  field.onChange(newValue);

                  // بستن حالت ویرایش با تاخیر
                  setTimeout(() => {
                    setIsEditing(false);
                  }, 100);
                }}
                mode="single"
                label=""
                placeholder={placeholder}
                disabled={disabled}
                fullWidth
              />
            );
          }}
        />
        {errors[name] && (
          <p className="text-xs text-red-500 mt-1">
            {typeof errors[name]?.message === "string"
              ? errors[name].message
              : "خطای نامعتبر"}
          </p>
        )}

        {/* دکمه لغو */}
        <button
          type="button"
          className="absolute left-1 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 z-10 p-1"
          onClick={handleCancelEdit}
        >
          ✕
        </button>
      </div>
    </div>
  );
}
