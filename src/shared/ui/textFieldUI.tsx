import qs from "query-string";
import { ChangeEvent, FC, useState } from "react";
import { useNavigate, useLocation, useSearchParams } from "react-router-dom";
import {
  TextField,
  BaseTextFieldProps,
  FilledInputProps,
  OutlinedInputProps,
  InputProps,
} from "@mui/material";

import { IReactFormHookProps } from "@/shared/constants/types";

export interface ITextFieldUiKitProps
  extends BaseTextFieldProps, IReactFormHookProps {
  onChange?: (value: string) => void;
  queryKey?: string;
  debounced?: boolean;
  delay?: number;
  slotProps?: any;
  InputProps?:
    | Partial<FilledInputProps>
    | Partial<OutlinedInputProps>
    | Partial<InputProps>
    | undefined;
}

export const TextFieldUI: FC<ITextFieldUiKitProps> = ({
  register,
  onChange,
  validation,
  name,
  InputProps,
  required,
  label,
  queryKey,
  debounced,
  slotProps,
  delay = 700,
  ...props
}) => {
  const [timerId, setTimerId] = useState<ReturnType<typeof setTimeout>>();

  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();

  const defaultValue = queryKey
    ? searchParams.get(queryKey) || undefined
    : undefined;

  const registerProps = register && name && register(name, validation);

  const onChangeHandler = (e: ChangeEvent<HTMLInputElement>) => {
    if (debounced && queryKey) {
      if (timerId) clearTimeout(timerId);

      const tId = setTimeout(() => {
        const url = qs.stringifyUrl(
          {
            url: location.pathname,
            query: {
              ...Object.fromEntries(searchParams.entries()),
              [queryKey]: e.target.value,
            },
          },
          {
            skipNull: true,
            skipEmptyString: true,
          },
        );

        navigate(url);
      }, delay);

      setTimerId(tId);
    }

    if (onChange) {
      onChange(e.target.value);
    }
  };

  if ((debounced && !queryKey) || (!debounced && queryKey)) {
    console.warn(
      "You're using the TextFieldUI debounce feature incorrectly (you must provide both 'debounced' and 'queryKey')",
    );
  }

  return (
    <TextField
      defaultValue={defaultValue}
      size="small"
      className="w-full text-[10px]!"
      slotProps={{ input: InputProps, ...slotProps }}
      onChange={onChangeHandler}
      label={
        required ? (
          <div className="flex gap-1">
            {label}
            <span className="text-red-500 text-[1rem]">*</span>
          </div>
        ) : (
          <span className="text-sm">{label}</span>
        )
      }
      {...props}
      {...registerProps}
    />
  );
};
