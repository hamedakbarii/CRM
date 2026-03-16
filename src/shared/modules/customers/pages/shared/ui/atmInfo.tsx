import { z } from "zod";
import { useFormContext } from "react-hook-form";

import { numberCheck } from "@/shared/lib/helper/numberCheck";

import { FormField } from "@/shared/ui/formField";
import { TextFieldUI } from "@/shared/ui/textFieldUI";
import { TooltipUI } from "@/shared/ui/tooltipUI";
import { ButtonUI } from "@/shared/ui/buttonUI";

import { AddCustomerSchema } from "../schema";
import {
  PaymentMethods,
  PaymentMethodsLabel,
  PaymentMethodsLength,
} from "@/shared/constants/enums/paymentMethods";
import { ICONS } from "@/shared/constants/icons";
import { AutocompleteUI } from "@/shared/ui/autoCompleteUI";

interface CorporationInfoProps {
  disabled?: boolean;
}

const paymentMethodOptions = Object.entries(PaymentMethods)
  .filter(([, v]) => typeof v === "number")
  .map(([, v]) => ({
    label: PaymentMethodsLabel[v as PaymentMethods],
    value: v as PaymentMethods,
  }));

type IForm = z.infer<typeof AddCustomerSchema>;

export const ATMInfo = ({ disabled }: CorporationInfoProps) => {
  const {
    control,
    formState: { errors },
    getValues,
    setValue,
  } = useFormContext<IForm>();

  const onAddFileUpload = () => {
    const stalelist = getValues("payments");
    const notSelectedType = paymentMethodOptions.find(
      (o) => !stalelist?.some((item) => item.paymentMethod === o.value)
    );
    if (!notSelectedType) return;

    const defaultFileUploadSetting = {
      psbName: null,
      description: null,
      posDeviceIPAddress: null,
      terminalNumber: null,
      paymentMethod: notSelectedType.value,
    };

    const newList = [...(stalelist ?? []), defaultFileUploadSetting];
    setValue("payments", newList);
  };

  const onDeletePayment = (paymentMethod: PaymentMethods) => {
    const payments = getValues("payments");
    if (!payments) return setValue("payments", null);

    const newArray = payments.filter((p) => p.paymentMethod !== paymentMethod);

    setValue("payments", newArray);
  };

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

      <div className="!space-y-3 col-span-2 max-h-140 overflow-y-auto">
        <FormField
          control={control}
          errors={errors}
          name="payments"
          renderField={(field) => (
            <>
              <div className="space-y-1 flex items-center gap-2">
                <p className="font-semibold">روش پرداخت:</p>
                <TooltipUI title="افزودن روش پرداخت">
                  <ButtonUI
                    disabled={field.value?.length === PaymentMethodsLength}
                    color="success"
                    onClick={onAddFileUpload}
                    className="!min-w-fit !mb-4"
                  >
                    <ICONS.Add className="size-5" />
                  </ButtonUI>
                </TooltipUI>
              </div>
              {field.value?.map((f, index) => (
                <div
                  key={`${f.paymentMethod}-${index}`}
                  className="w-full flex flex-col sm:flex-row gap-1.5 border border-gray-200 rounded-sm py-4 px-3"
                >
                  <div className="!space-y-1 w-full sm:w-1/4">
                    <FormField
                      control={control}
                      name={`payments.${index}.paymentMethod`}
                      errors={errors}
                      renderField={(field) => (
                        <AutocompleteUI
                          {...field}
                          fullWidth
                          label="درگاه پرداخت"
                          selectOption={paymentMethodOptions}
                          value={
                            paymentMethodOptions.find(
                              (o) => o.value === field.value
                            ) || null
                          }
                          onChange={(o) => field.onChange(o ? o.value : null)}
                          required
                        />
                      )}
                    />
                  </div>
                  <div className="!space-y-1 w-full sm:w-1/4">
                    <FormField
                      control={control}
                      name={`payments.${index}.psbName`}
                      errors={errors}
                      renderField={(field) => (
                        <TextFieldUI {...field} fullWidth label="نام PSB" />
                      )}
                    />
                  </div>
                  <div className="!space-y-1 w-full sm:w-1/4">
                    <FormField
                      control={control}
                      name={`payments.${index}.posDeviceIPAddress`}
                      errors={errors}
                      renderField={(field) => (
                        <TextFieldUI
                          {...field}
                          fullWidth
                          label="آدرس ip دستگاه پوز"
                          onChange={(v) => numberCheck(v, field.onChange, true)}
                        />
                      )}
                    />
                  </div>
                  <div className="!space-y-1 w-full sm:w-1/4">
                    <FormField
                      control={control}
                      name={`payments.${index}.terminalNumber`}
                      errors={errors}
                      renderField={(field) => (
                        <TextFieldUI
                          {...field}
                          fullWidth
                          label="شماره ترمینال"
                          onChange={(v) => numberCheck(v, field.onChange, true)}
                        />
                      )}
                    />
                  </div>
                  <div className="!space-y-1 w-full sm:w-1/4">
                    <FormField
                      control={control}
                      name={`payments.${index}.description`}
                      errors={errors}
                      renderField={(field) => (
                        <TextFieldUI {...field} fullWidth label="توضیجات" />
                      )}
                    />
                  </div>

                  <TooltipUI title="حذف">
                    <ButtonUI
                      color="error"
                      onClick={() => onDeletePayment(f.paymentMethod)}
                      className="!min-w-fit !min-h-fit"
                    >
                      <ICONS.Remove className="size-5" />
                    </ButtonUI>
                  </TooltipUI>
                </div>
              ))}
            </>
          )}
        />
      </div>
    </div>
  );
};
