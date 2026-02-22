import { JSXElementConstructor, ReactElement } from "react";
import {
  Controller,
  Control,
  FieldValues,
  ControllerRenderProps,
  Path,
  FieldErrors,
  FieldName,
} from "react-hook-form";
import {
  ErrorMessage,
  FieldValuesFromFieldErrors,
} from "@hookform/error-message";

interface IFormFieldProps<T extends FieldValues> {
  control: Control<T>;
  name: Path<T> | FieldName<FieldValuesFromFieldErrors<FieldErrors<T>>>;
  rules?: any;
  errors: FieldErrors<T>;
  renderField: (
    field: ControllerRenderProps<T, Path<T>>
  ) => ReactElement<unknown, string | JSXElementConstructor<any>>;
}

export const FormField = <T extends FieldValues>({
  control,
  name,
  rules,
  errors,
  renderField,
}: IFormFieldProps<T>) => {
  return (
    <>
      <Controller
        control={control}
        name={name as Path<T>}
        rules={rules}
        render={({ field }) => renderField(field)}
      />

      <ErrorMessage
        errors={errors}
        name={name as FieldName<FieldValuesFromFieldErrors<FieldErrors<T>>>}
        render={({ message }) => (
          <p className="text-rose-500 text-sm mr-1.5">{message}</p>
        )}
      />
    </>
  );
};
