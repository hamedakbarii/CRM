import { z } from "zod";
import { useFormContext } from "react-hook-form";

import { FormField } from "@/shared/ui/formField";
import { TextFieldUI } from "@/shared/ui/textFieldUI";
import { PasswordFieldUI } from "@/shared/ui/passwordFieldUI";

import { AddCustomerSchema } from "../schema";
import { numberCheck } from "@/shared/lib/helper/numberCheck";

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

      <div className="!space-y-1">
        <FormField
          control={control}
          name="dorsandeskUserName"
          errors={errors}
          renderField={(field) => (
            <TextFieldUI
              {...field}
              disabled={disabled}
              label="نام کاربری DorsanDesk"
            />
          )}
        />
      </div>

      <div className="!space-y-1">
        <FormField
          control={control}
          name="dorsandeskPassword"
          errors={errors}
          renderField={(field) => (
            <PasswordFieldUI
              {...field}
              disabled={disabled}
              label="رمز عبور DorsanDesk"
            />
          )}
        />
      </div>

      <div className="!space-y-1">
        <FormField
          control={control}
          name="anydeskUserName"
          errors={errors}
          renderField={(field) => (
            <TextFieldUI
              {...field}
              disabled={disabled}
              label="نام کاربری AnyDesk"
            />
          )}
        />
      </div>

      <div className="!space-y-1">
        <FormField
          control={control}
          name="anydeskPassword"
          errors={errors}
          renderField={(field) => (
            <PasswordFieldUI
              {...field}
              disabled={disabled}
              label="رمز عبور AnyDesk"
            />
          )}
        />
      </div>

      <div className="!space-y-1">
        <FormField
          control={control}
          name="serverAdministratorUserName"
          errors={errors}
          renderField={(field) => (
            <TextFieldUI
              {...field}
              disabled={disabled}
              label="نام کاربری مدیر سرور"
            />
          )}
        />
      </div>

      <div className="!space-y-1">
        <FormField
          control={control}
          name="serverAdministratorPassword"
          errors={errors}
          renderField={(field) => (
            <PasswordFieldUI
              {...field}
              disabled={disabled}
              label="رمز عبور مدیر سرور"
            />
          )}
        />
      </div>

      <div className="!space-y-1">
        <FormField
          control={control}
          name="ipServer"
          errors={errors}
          renderField={(field) => (
            <TextFieldUI
              {...field}
              disabled={disabled}
              label="ip سرور"
              onChange={(v) => numberCheck(v, field.onChange, true)}
            />
          )}
        />
      </div>
    </div>
  );
};
