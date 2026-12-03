// shared/ui/editableDatePicker/index.tsx
import { useState, useRef, useEffect } from "react";
import { IconButton } from "@mui/material";
import {
  Control,
  Controller,
  FieldErrors,
  FieldValues,
  Path,
} from "react-hook-form";
import { ICONS } from "@/shared/constants/icons";
import { DatePickerUI } from "@/shared/ui/datePicker";
import {
  convertISOToDayValue,
  dateObjectToISOString,
} from "@/shared/lib/helper/dateTimeHelper";
import { toPersianDigits } from "@/shared/lib/helper/dateTimeHelper";
import { editableRowClassName } from "@/shared/ui/editableRow";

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
  const containerRef = useRef<HTMLDivElement>(null);
  const initialValueRef = useRef<string | undefined>(
    value ? new Date(value).toISOString() : undefined,
  );

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setSelectedDate(value ? new Date(value).toISOString() : undefined);
  }, [value]);

  useEffect(() => {
    if (!isEditing) return;

    const handleDocumentPointerDown = (event: PointerEvent) => {
      if (!containerRef.current?.contains(event.target as Node)) {
        setSelectedDate(initialValueRef.current);
        setIsEditing(false);
      }
    };

    document.addEventListener("pointerdown", handleDocumentPointerDown);

    return () => {
      document.removeEventListener("pointerdown", handleDocumentPointerDown);
    };
  }, [isEditing]);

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

  const handleStartEdit = () => {
    if (disabled) return;
    const normalizedValue = selectedDate
      ? new Date(selectedDate).toISOString()
      : undefined;
    initialValueRef.current = normalizedValue;
    setSelectedDate(normalizedValue);
    setIsEditing(true);
  };

  // const handleCancelEdit = () => {
  //   setSelectedDate(initialValueRef.current);
  //   setIsEditing(false);
  // };

  if (!isEditing) {
    return (
      <div
        className={editableRowClassName(disabled)}
        onClick={handleStartEdit}
      >
        <p className="text-gray-500 text-sm w-48">{label}:</p>
        <div className="flex-1 flex items-center justify-between border-b border-dashed border-gray-300 min-h-10 px-2 rounded">
          <p className="text-sm flex-1">{displayValue}</p>
          {!disabled && (
            <IconButton
              size="small"
              className="opacity-0 group-hover:opacity-100 transition-opacity"
              onClick={(event) => {
                event.stopPropagation();
                handleStartEdit();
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
    <div ref={containerRef} className="flex items-center gap-1">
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

                  setSelectedDate(newValue);
                  initialValueRef.current = newValue;

                  field.onChange(newValue);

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

        {/* <button
          type="button"
          className="absolute left-1 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 z-10 p-1"
          onClick={handleCancelEdit}
        >
          ✕
        </button> */}
      </div>
    </div>
  );
}
