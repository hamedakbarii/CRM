import qs from "query-string";
import { FC, useState } from "react";
import { useNavigate, useLocation, useSearchParams } from "react-router-dom";
import {
  BaseTextFieldProps,
  FilledInputProps,
  OutlinedInputProps,
  InputProps,
  InputAdornment,
  IconButton,
} from "@mui/material";

import { TextFieldUI } from "./textFieldUI";

import { ICONS } from "@/shared/constants/icons";

export interface IPasswordFieldUIProps extends BaseTextFieldProps {
  onChange?: (value: string) => void;
  queryKey?: string;
  debounced?: boolean;
  delay?: number;
  InputProps?:
    | Partial<FilledInputProps>
    | Partial<OutlinedInputProps>
    | Partial<InputProps>
    | undefined;
}

export const PasswordFieldUI: FC<IPasswordFieldUIProps> = ({
  onChange,
  InputProps,
  required,
  label,
  queryKey,
  debounced,
  delay = 700,
  ...props
}) => {
  const [timerId, setTimerId] = useState<ReturnType<typeof setTimeout>>();
  const [showPassword, setShowPassword] = useState(false);

  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();

  const defaultValue = queryKey
    ? searchParams.get(queryKey) || undefined
    : undefined;

  const onChangeHandler = (value: string) => {
    if (debounced && queryKey) {
      if (timerId) clearTimeout(timerId);

      const newTimer = setTimeout(() => {
        const url = qs.stringifyUrl(
          {
            url: location.pathname,
            query: {
              ...Object.fromEntries(searchParams.entries()),
              [queryKey]: value,
            },
          },
          { skipNull: true, skipEmptyString: true }
        );

        navigate(url);
      }, delay);

      setTimerId(newTimer);
    }

    onChange?.(value);
  };

  if ((debounced && !queryKey) || (!debounced && queryKey)) {
    console.warn(
      "PasswordFieldUI: You must provide both 'debounced' and 'queryKey' to enable debounced URL syncing."
    );
  }

  const passwordAdornment = {
    endAdornment: (
      <InputAdornment position="end">
        <IconButton onClick={() => setShowPassword((prev) => !prev)} edge="end">
          {showPassword ? (
            <ICONS.EyeOff className="size-5" />
          ) : (
            <ICONS.Eye className="size-5" />
          )}
        </IconButton>
      </InputAdornment>
    ),
    ...InputProps,
  };

  return (
    <TextFieldUI
      type={showPassword ? "text" : "password"}
      defaultValue={defaultValue}
      size="small"
      className="w-full"
      slotProps={{ input: passwordAdornment }}
      onChange={onChangeHandler}
      label={
        required ? (
          <div className="flex gap-1">
            {label}
            <span className="text-red-500 text-[1rem]">*</span>
          </div>
        ) : (
          label
        )
      }
      {...props}
    />
  );
};
