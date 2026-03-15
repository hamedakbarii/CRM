import { z } from "zod";
import { useFormContext } from "react-hook-form";

import { utils } from "@hassanmojab/react-modern-calendar-datepicker";

import { FormField } from "@/shared/ui/formField";
import { AutocompleteUI } from "@/shared/ui/autoCompleteUI";
import { TextFieldUI } from "@/shared/ui/textFieldUI";
import { DatePickerUI } from "@/shared/ui/datePicker";

import { AddCustomerSchema } from "../schema";
import {
  ServiceTypes,
  ServiceTypesLabel,
} from "@/shared/constants/enums/serviceTypes";
import {
  ServerTypes,
  ServerTypesLabel,
} from "@/shared/constants/enums/serverTypes";
import {
  DeploymentTypes,
  DeploymentTypesLabel,
} from "@/shared/constants/enums/deploymentTypes";
import {
  PurchaseStatus,
  PurchaseStatusLabel,
} from "@/shared/constants/enums/purchaseStatus";

interface ProductInfoProps {
  disabled?: boolean;
}

const serverTypesOptions = Object.entries(ServerTypes)
  .filter(([, v]) => typeof v === "number")
  .map(([, v]) => ({
    label: ServerTypesLabel[v as ServerTypes],
    value: v as ServerTypes,
  }));
const serviceTypesOptions = Object.entries(ServiceTypes)
  .filter(([, v]) => typeof v === "number")
  .map(([, v]) => ({
    label: ServiceTypesLabel[v as ServiceTypes],
    value: v as ServiceTypes,
  }));
const deploymentTypesOptions = Object.entries(DeploymentTypes)
  .filter(([, v]) => typeof v === "number")
  .map(([, v]) => ({
    label: DeploymentTypesLabel[v as DeploymentTypes],
    value: v as DeploymentTypes,
  }));
const purchaseStatusOptions = Object.entries(PurchaseStatus)
  .filter(([, v]) => typeof v === "number")
  .map(([, v]) => ({
    label: PurchaseStatusLabel[v as PurchaseStatus],
    value: v as PurchaseStatus,
  }));
const today = utils("fa").getToday();

type IForm = z.infer<typeof AddCustomerSchema>;

export const ProductInfo = ({ disabled }: ProductInfoProps) => {
  const {
    control,
    formState: { errors },
  } = useFormContext<IForm>();

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
      <div className="!space-y-1">
        <FormField
          control={control}
          name="purchaseDate"
          errors={errors}
          renderField={(field) => (
            <DatePickerUI
              {...field}
              fullWidth
              disabled={disabled}
              label="تاریخ خرید نرم افزار"
              mode="single"
              required
              minimummDate={today}
            />
          )}
        />
      </div>
      <div className="!space-y-1">
        <FormField
          control={control}
          name="purchaseStatus"
          errors={errors}
          renderField={(field) => (
            <AutocompleteUI
              {...field}
              disabled={disabled}
              label="وضعیت پرداخت"
              selectOption={purchaseStatusOptions}
              value={
                purchaseStatusOptions.find((o) => o.value === field.value) || null
              }
              onChange={(o) => field.onChange(o ? o.value : null)}
            />
          )}
        />
      </div>
      <div className="!space-y-1">
        <FormField
          control={control}
          name="uniqId"
          errors={errors}
          renderField={(field) => (
            <TextFieldUI
              {...field}
              disabled={disabled}
              label="شناسه مرکز در پارسیزطب"
            />
          )}
        />
      </div>
      <div className="!space-y-1">
        <FormField
          control={control}
          name="serviceType"
          errors={errors}
          renderField={(field) => (
            <AutocompleteUI
              {...field}
              disabled={disabled}
              label="نوع سرویس"
              selectOption={serviceTypesOptions}
              value={
                serviceTypesOptions.find((o) => o.value === field.value) || null
              }
              onChange={(o) => field.onChange(o ? o.value : null)}
            />
          )}
        />
      </div>
      <div className="!space-y-1">
        <FormField
          control={control}
          name="serverType"
          errors={errors}
          renderField={(field) => (
            <AutocompleteUI
              {...field}
              disabled={disabled}
              label="نوع سرور"
              selectOption={serverTypesOptions}
              value={
                serverTypesOptions.find((o) => o.value === field.value) || null
              }
              onChange={(o) => field.onChange(o ? o.value : null)}
            />
          )}
        />
      </div>
      <div className="!space-y-1">
        <FormField
          control={control}
          name="deploymentType"
          errors={errors}
          renderField={(field) => (
            <AutocompleteUI
              {...field}
              disabled={disabled}
              label="وضعیت استقرار"
              selectOption={deploymentTypesOptions}
              value={
                deploymentTypesOptions.find((o) => o.value === field.value) ||
                null
              }
              onChange={(o) => field.onChange(o ? o.value : null)}
            />
          )}
        />
      </div>
    </div>
  );
};
