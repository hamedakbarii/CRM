import { useState } from "react";
import { TextFieldUI } from "./textFieldUI";

interface CurrencyTextFieldUIProps {
  value: number | string;
  onChange: (value: number) => void;
  label?: string;
  disabled?: boolean;
  locale?: Intl.LocalesArgument;
  unit?: string;
}

export const CurrencyTextFieldUI = ({
  value,
  onChange,
  label = "مبلغ",
  disabled = false,
  locale = "fa-IR",
  unit = "ريال",
}: CurrencyTextFieldUIProps) => {
  const formatCurrency = (val: number) => {
    if (val === 0) return "۰";
    return new Intl.NumberFormat(locale).format(val);
  };

  const reverseFormat = (val: string): number => {
    const englishDigits = val
      .replace(/[۰-۹]/g, (d) => String("۰۱۲۳۴۵۶۷۸۹".indexOf(d)))
      .replace(/[^\d]/g, "");
    return Number(englishDigits || 0);
  };

  const [displayValue, setDisplayValue] = useState<string>(
    value === 0 ? "۰" : value ? formatCurrency(Number(value)) : ""
  );

  const handleChange = (v: string) => {
    if (v === "") {
      setDisplayValue("");
      onChange(0);
      return;
    }

    const nextNumeric = reverseFormat(v);
    const numericValue = nextNumeric;

    const formatted = numericValue === 0 ? "۰" : formatCurrency(numericValue);
    setDisplayValue(formatted);
    onChange(numericValue);
  };

  return (
    <TextFieldUI
      label={label}
      disabled={disabled}
      value={displayValue}
      onChange={handleChange}
      InputProps={{
        endAdornment: unit ? <span>{unit}</span> : undefined,
      }}
    />
  );
};
