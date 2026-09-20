import { ReactElement } from "react";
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

interface IFormFieldProps<
  T extends FieldValues,
  K extends Path<T>,
  TTransformedValues extends FieldValues = T,
> {
  control: Control<T, any, TTransformedValues>;
  name: K;
  errors: FieldErrors<T>;
  renderField: (field: ControllerRenderProps<T, K>) => ReactElement;
}

export const FormField = <
  T extends FieldValues,
  K extends Path<T>,
  TTransformedValues extends FieldValues = T,
>({
  control,
  name,
  errors,
  renderField,
}: IFormFieldProps<T, K, TTransformedValues>) => {
  return (
    <>
      <Controller
        control={control}
        name={name}
        render={({ field }) => renderField(field)}
      />
      <ErrorMessage
        errors={errors}
        name={
          name as unknown as FieldName<
            FieldValuesFromFieldErrors<FieldErrors<T>>
          >
        }
        render={({ message }) => (
          <p className="text-rose-500 text-sm">{message}</p>
        )}
      />
    </>
  );
};
