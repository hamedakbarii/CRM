import { ReactNode, useId } from "react";
import { FormControl, InputLabel, Select, SelectProps } from "@mui/material";

export interface ISelectFieldUIProps extends Omit<SelectProps, "label"> {
  label: string;
  required?: boolean;
  error?: boolean;
  children: ReactNode;
}

/**
 * Shared Select with a standard MUI floating label. The label sits inside the
 * field when empty and floats onto the outline on focus or when a value exists.
 */
export const SelectFieldUI = ({
  label,
  required,
  error,
  children,
  ...props
}: ISelectFieldUIProps) => {
  const id = useId();
  const labelId = `${id}-label`;

  return (
    <FormControl fullWidth size="small" variant="outlined" error={error}>
      <InputLabel id={labelId} htmlFor={`${id}-select`} required={required}>
        {label}
      </InputLabel>
      <Select
        {...props}
        variant="outlined"
        id={`${id}-select`}
        labelId={labelId}
        label={label}
        required={required}
      >
        {children}
      </Select>
    </FormControl>
  );
};
