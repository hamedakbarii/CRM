import { z } from "zod";
import { useFormContext } from "react-hook-form";

import { FormField } from "@/shared/ui/formField";
import { TextFieldUI } from "@/shared/ui/textFieldUI";
import { PasswordFieldUI } from "@/shared/ui/passwordFieldUI";

import { AddCustomerSchema } from "../schema";

interface UserInfoProps {
  disabled?: boolean;
}

type IForm = z.infer<typeof AddCustomerSchema>;

export const UserInfo = ({ disabled }: UserInfoProps) => {
  const {
    control,
    formState: { errors },
  } = useFormContext<IForm>();

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
      <div className="!space-y-1">
        <FormField
          control={control}
          name="userName"
          errors={errors}
          renderField={(field) => (
            <TextFieldUI
              {...field}
              required
              disabled={disabled}
              label="نام کاربری"
            />
          )}
        />
      </div>

      <div className="!space-y-1">
        <FormField
          control={control}
          name="password"
          errors={errors}
          renderField={(field) => (
            <PasswordFieldUI
              {...field}
              disabled={disabled}
              label="رمز عبور"
              required
            />
          )}
        />
      </div>
    </div>
  );
};
