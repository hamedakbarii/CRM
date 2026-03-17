import { z } from "zod";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";

import { numberCheck } from "@/shared/lib/helper/numberCheck";

import { AutocompleteUI } from "@/shared/ui/autoCompleteUI";
import { DialogUI } from "@/shared/ui/dialogUI";
import { FormField } from "@/shared/ui/formField";
import { SubmitButtons } from "@/shared/ui/submitButtons";
import { TextFieldUI } from "@/shared/ui/textFieldUI";

import { AddPaymentSchema } from "../schema";
import {
  PaymentMethods,
  PaymentMethodsLabel,
} from "@/shared/constants/enums/paymentMethods";

type IForm = z.infer<typeof AddPaymentSchema>;
interface IAddPaymentProps {
  onSubmit: (values: IForm) => Promise<void> | void;
  onClose: () => void;
}

const paymentMethodOptions = Object.entries(PaymentMethods)
  .filter(([, v]) => typeof v === "number")
  .map(([, v]) => ({
    label: PaymentMethodsLabel[v as PaymentMethods],
    value: v as PaymentMethods,
  }));

export const AddPayment = ({ onSubmit, onClose }: IAddPaymentProps) => {
  const {
    control,
    formState: { errors },
    handleSubmit,
  } = useForm<IForm>({
    defaultValues: {
      paymentMethod: PaymentMethods.Sep,
      posDeviceIPAddress: null,
      psbName: null,
      terminalNumber: null,
      description: null,
    },
    resolver: zodResolver(AddPaymentSchema),
  });

  const handleClose = () => {
    onClose();
  };

  const onSubmition = async (values: IForm) => {
    await onSubmit(values);

    handleClose();
  };

  return (
    <DialogUI
      open
      title="افزودن روش پرداخت"
      onClose={handleClose}
      contentClassName="!pb-14 !pt-3"
    >
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div className="!space-y-1 w-full">
          <FormField
            control={control}
            name="paymentMethod"
            errors={errors}
            renderField={(field) => (
              <AutocompleteUI
                {...field}
                fullWidth
                label="درگاه پرداخت"
                selectOption={paymentMethodOptions}
                value={
                  paymentMethodOptions.find((o) => o.value === field.value) ||
                  null
                }
                onChange={(o) => field.onChange(o ? o.value : null)}
                required
              />
            )}
          />
        </div>
        <div className="!space-y-1 w-full">
          <FormField
            control={control}
            name="psbName"
            errors={errors}
            renderField={(field) => (
              <TextFieldUI {...field} fullWidth label="نام PSB" />
            )}
          />
        </div>
        <div className="!space-y-1 w-full">
          <FormField
            control={control}
            name="posDeviceIPAddress"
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
        <div className="!space-y-1 w-full">
          <FormField
            control={control}
            name="terminalNumber"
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
        <div className="!space-y-1 w-full sm:col-span-2">
          <FormField
            control={control}
            name="description"
            errors={errors}
            renderField={(field) => (
              <TextFieldUI
                {...field}
                fullWidth
                label="توضیجات"
                multiline
                rows={3}
              />
            )}
          />
        </div>
        <div className="absolute right-1/2 translate-x-1/2 bottom-0 flex items-center justify-center gap-2 sm:col-span-2">
          <SubmitButtons
            submitButtonType="button"
            cancelLabel="لغو"
            onSubmit={handleSubmit(onSubmition)}
            onCancel={handleClose}
          />
        </div>
      </div>
    </DialogUI>
  );
};
