import React from "react";
import { FormControl, InputLabel, MenuItem, Select, FormHelperText } from "@mui/material";
import { ControllerRenderProps, FieldError } from "react-hook-form";

// تعریف تایپ برای آپشن‌ها
export interface ISelectOption {
  label: string;
  value: string | number;
}

interface ISelectUIProps extends Omit<ControllerRenderProps, "ref"> {
  label?: string;
  options: ISelectOption[];
  disabled?: boolean;
  required?: boolean;
  fullWidth?: boolean;
  error?: FieldError;
  placeholder?: string;
}

export const SelectUI: React.FC<ISelectUIProps> = ({
  label,
  options,
  disabled = false,
  required = false,
  fullWidth = true,
  error,
  placeholder,
  value,
  onChange,
  onBlur,
  name,
  ...rest
}) => {
  // تولید یک ID یکتا برای اتصال Label و Select
  const labelId = `select-${name}`;

  return (
    <FormControl fullWidth={fullWidth} error={!!error} disabled={disabled}>
      {label && (
        <InputLabel id={labelId} required={required}>
          {label}
        </InputLabel>
      )}
      <Select
        labelId={labelId}
        label={label}
        value={value || ""} // اطمینان از اینکه مقدار خالی رشته خالی است
        onChange={onChange}
        onBlur={onBlur}
        name={name}
        displayEmpty
        renderValue={(selected) => {
          // اگر مقداری انتخاب نشده و پلیس‌هولدر داریم، آن را نمایش بده
          if (!selected && placeholder) {
            return <span style={{ color: "#9ca3af" }}>{placeholder}</span>;
          }
          // پیدا کردن لیبل آپشن انتخاب شده
          const selectedOption = options.find((opt) => opt.value === selected);
          return selectedOption ? selectedOption.label : "";
        }}
        {...rest}
      >
        {/* آیتم پلیس‌هولدر (اختیاری) */}
        {placeholder && (
          <MenuItem value="" disabled>
            {placeholder}
          </MenuItem>
        )}
        
        {/* رندر کردن لیست آپشن‌ها */}
        {options.map((option) => (
          <MenuItem key={option.value} value={option.value}>
            {option.label}
          </MenuItem>
        ))}
      </Select>
      
      {/* نمایش متن خطا در زیر سلکت */}
      {error && <FormHelperText>{error.message}</FormHelperText>}
    </FormControl>
  );
};