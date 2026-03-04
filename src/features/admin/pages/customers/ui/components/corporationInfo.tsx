import { z } from "zod";
import { useFormContext } from "react-hook-form";

import { numberCheck } from "@/shared/lib/helper/numberCheck";

import { FormField } from "@/shared/ui/formField";
import { TextFieldUI } from "@/shared/ui/textFieldUI";

import { AddCustomerSchema } from "../../schema";

interface CorporationInfoProps {
  disabled?: boolean;
}

type IForm = z.infer<typeof AddCustomerSchema>;

export const CorporationInfo = ({ disabled }: CorporationInfoProps) => {
  const {
    control,
    formState: { errors },
  } = useFormContext<IForm>();

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
      <div className="!space-y-1">
        <FormField
          control={control}
          name="psbCompanyName"
          errors={errors}
          renderField={(field) => (
            <TextFieldUI {...field} disabled={disabled} label="نام شرکت PSB" />
          )}
        />
      </div>

      <div className="!space-y-1">
        <FormField
          control={control}
          name="posDeviceIPAddress"
          errors={errors}
          renderField={(field) => (
            <TextFieldUI
              {...field}
              disabled={disabled}
              label="IP دستگاه POS"
              onChange={(v) => numberCheck(v, field.onChange, true)}
            />
          )}
        />
      </div>

      <div className="!space-y-1">
        <FormField
          control={control}
          name="terminalNumber"
          errors={errors}
          renderField={(field) => (
            <TextFieldUI
              {...field}
              disabled={disabled}
              label="شماره ترمینال"
              onChange={(v) => numberCheck(v, field.onChange, true)}
            />
          )}
        />
      </div>
    </div>
  );
};
