import { z } from "zod";
import { useFormContext } from "react-hook-form";

import { numberCheck } from "@/shared/lib/helper/numberCheck";

import { FormField } from "@/shared/ui/formField";
import { TextFieldUI } from "@/shared/ui/textFieldUI";
import { PasswordFieldUI } from "@/shared/ui/passwordFieldUI";

import { AddCustomerSchema } from "../schema";

interface SmsInfoProps {
  disabled?: boolean;
}

type IForm = z.infer<typeof AddCustomerSchema>;

export const SmsInfo = ({ disabled }: SmsInfoProps) => {
  const {
    control,
    formState: { errors },
  } = useFormContext<IForm>();

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
      <div className="!space-y-1">
        <FormField
          control={control}
          name="smsPrivateLineNumber"
          errors={errors}
          renderField={(field) => (
            <TextFieldUI
              {...field}
              disabled={disabled}
              label="شماره پیامک اختصاصی"
              onChange={(v) => numberCheck(v, field.onChange)}
            />
          )}
        />
      </div>

      <div className="!space-y-1">
        <FormField
          control={control}
          name="smsNumberNotification"
          errors={errors}
          renderField={(field) => (
            <TextFieldUI
              {...field}
              disabled={disabled}
              label="شماره پیامک اطلاع رسانی"
              onChange={(v) => numberCheck(v, field.onChange)}
            />
          )}
        />
      </div>

      <div className="!space-y-1">
        <FormField
          control={control}
          name="smsUserName"
          errors={errors}
          renderField={(field) => (
            <TextFieldUI
              {...field}
              disabled={disabled}
              label="نام کاربری پیامک"
            />
          )}
        />
      </div>
      <div className="!space-y-1">
        <FormField
          control={control}
          name="smsPassword"
          errors={errors}
          renderField={(field) => (
            <PasswordFieldUI
              {...field}
              disabled={disabled}
              label="رمز عبور پیامک"
            />
          )}
        />
      </div>
    </div>
  );
};
