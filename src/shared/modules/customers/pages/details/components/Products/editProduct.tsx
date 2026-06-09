import { z } from "zod";
import { useCallback, useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { useForm } from "react-hook-form";
import { Checkbox, FormControlLabel, Stack } from "@mui/material";

import { FormField } from "@/shared/ui/formField";
import { AutocompleteUI } from "@/shared/ui/autoCompleteUI";
import { AutocompleteMultipleUI } from "@/shared/ui/autocompleteMultipleUI";
import { useAbortableCall } from "@/shared/hooks/useAbortableCall";
import Container from "@/shared/modules/container";
import { AddCustomerSchema } from "../../../shared/schema";
import { getCustomer } from "../../../../services";
import { IGetCustomerResponse } from "@/shared/modules/customers/services/models/getCustomer";
import { ICONS } from "@/shared/constants/icons";

import {
  CenterTypes,
  CenterTypesLabel,
} from "@/shared/constants/enums/centerTypes";
import {
  CenterDetailsTypes,
  CenterDetailsTypesLabel,
} from "@/shared/constants/enums/centerDetailsTypes";
import {
  DepartmentTypes,
  DepartmentTypesLabel,
} from "@/shared/constants/enums/departmentTypes";
import {
  SoftwareStatus,
  SoftwareStatusLabel,
} from "@/shared/constants/enums/softwareStatus";
import { SubmitButtons } from "@/shared/ui/submitButtons";

interface BaseInfoProps {
  disabled?: boolean;
}

const centerTypesOptions = Object.entries(CenterTypes)
  .filter(([, v]) => typeof v === "number")
  .map(([, v]) => ({
    label: CenterTypesLabel[v as CenterTypes],
    value: v as CenterTypes,
  }));
const centerDetailsTypesOptions = Object.entries(CenterDetailsTypes)
  .filter(([, v]) => typeof v === "number")
  .map(([, v]) => ({
    label: CenterDetailsTypesLabel[v as CenterDetailsTypes],
    value: v as CenterDetailsTypes,
  }));
const departmentTypesOptions = Object.entries(DepartmentTypes)
  .filter(([, v]) => typeof v === "number")
  .map(([, v]) => ({
    label: DepartmentTypesLabel[v as DepartmentTypes],
    value: v as DepartmentTypes,
  }));

const softwareStatusOptions = Object.entries(SoftwareStatus)
  .filter(([, v]) => typeof v === "number")
  .map(([, v]) => ({
    label: SoftwareStatusLabel[v as SoftwareStatus],
    value: v as SoftwareStatus,
  }));
type IForm = z.infer<typeof AddCustomerSchema>;

const EditProductBody = ({
  disabled,
  form,
}: BaseInfoProps & { form: ReturnType<typeof useForm<IForm>> }) => {
  const {
    control,
    formState: { errors },
  } = form;

  return (
    <form className="grid grid-cols-2 sm:grid-cols-2 gap-3 p-4">
      <div className="col-span-2 sm:col-span-1">
        <FormField
          control={control}
          name="centerType"
          errors={errors}
          renderField={(field) => (
            <AutocompleteUI
              {...field}
              disabled={disabled}
              label="نوع مرکز"
              selectOption={centerTypesOptions}
              value={
                centerTypesOptions.find((o) => o.value === field.value) || null
              }
              onChange={(o) => field.onChange(o ? o.value : null)}
            />
          )}
        />
      </div>

      <div className="col-span-2 sm:col-span-1">
        <FormField
          control={control}
          name="centerDetailsType"
          errors={errors}
          renderField={(field) => (
            <AutocompleteMultipleUI
              {...field}
              disabled={disabled}
              label="جزئیات مرکز"
              value={field.value ?? []}
              selectOption={centerDetailsTypesOptions}
              limitTags={6}
            />
          )}
        />
      </div>

      <div className="col-span-2 sm:col-span-1">
        <FormField
          control={control}
          name="departmentType"
          errors={errors}
          renderField={(field) => (
            <AutocompleteMultipleUI
              {...field}
              disabled={disabled}
              label="جزئیات بخش های مرکز"
              selectOption={departmentTypesOptions}
              value={field.value ?? []}
            />
          )}
        />
      </div>

      <div className="col-span-2 sm:col-span-1">
        <FormField
          control={control}
          name="softwareStatus"
          errors={errors}
          renderField={(field) => (
            <AutocompleteMultipleUI
              {...field}
              disabled={disabled}
              label="وضعیت نرم افزار"
              selectOption={softwareStatusOptions}
              value={field.value ?? []}
              limitTags={3}
              required
            />
          )}
        />
      </div>

      <div className="col-span-2 sm:col-span-1">
        <FormField
          control={control}
          name="managementFollowUp"
          errors={errors}
          renderField={(field) => (
            <FormControlLabel
              disabled={disabled}
              label="نیاز به پیگیری مدیریت"
              control={
                <Checkbox
                  {...field}
                  size="small"
                  checked={field.value}
                  onChange={(_, c) => field.onChange(c)}
                />
              }
            />
          )}
        />
      </div>

      <div className="absolute bottom-4 right-1/2 translate-x-1/2">
        <SubmitButtons />
      </div>
    </form>
  );
};

const EditProductPage = () => {
  const { customerId, productId } = useParams<{
    customerId: string;
    productId: string;
  }>();
  const [customer, setCustomer] = useState<IGetCustomerResponse | null>(null);
  const [product, setProduct] = useState<any>(null);

  const form = useForm<IForm>({ defaultValues: {} as IForm });

  const fetchCustomer = useCallback(
    async ({ signal }: { signal: AbortSignal }) => {
      if (!customerId) return null;

      const { data } = await getCustomer(Number(customerId), { signal });
      return data ?? null;
    },
    [customerId],
  );

  const {
    isPending: isLoading,
    isError,
    onSubmit: getCustomerById,
  } = useAbortableCall<IGetCustomerResponse | null>(
    fetchCustomer,
    (data) => {
      setCustomer(data);
      const normalizedProduct = Array.isArray(data?.parsizTebProducts)
        ? (data.parsizTebProducts.find(
            (item) => String(item.id ?? item.productId) === productId,
          ) ?? null)
        : (data?.parsizTebProducts ?? null);
      setProduct(normalizedProduct);
    },
    (error) => console.log("ERROR_IN_GETTING_CUSTOMER", error),
  );

  useEffect(() => {
    getCustomerById();
  }, []);

  useEffect(() => {
    if (product) {
      form.reset({
        centerType: product.centerType ?? null,
        centerDetailsType: product.centerDetailsType ?? null,
        departmentType: product.departmentType ?? null,
        softwareStatus: product.softwareStatus ?? null,
        managementFollowUp: product.managementFollowUp ?? false,
      } as IForm);
    }
  }, [product, form]);

  const productMissing = !isLoading && !product && !!customer;

  return (
    <Container>
      <Stack className="min-h-[calc(100vh-150px)]">
        {isLoading && (
          <div className="size-full flex items-center justify-center gap-2 border border-gray-300 rounded-sm">
            <ICONS.Loader className="size-5 animate-spin" />
            در حال دریافت اطلاعات محصول...
          </div>
        )}

        {product && <EditProductBody disabled={false} form={form} />}

        {productMissing && (
          <div className="size-full flex items-center justify-center gap-2 border border-gray-300 rounded-sm">
            <ICONS.ServerCrash className="size-5 text-rose-600" />
            محصول مورد نظر پیدا نشد.
          </div>
        )}

        {isError && (
          <div className="size-full flex items-center justify-center gap-2 border border-gray-300 rounded-sm">
            <ICONS.ServerCrash className="size-5 text-rose-600" />
            مشکلی پیش آمده بعداً تلاش کنید.
          </div>
        )}
      </Stack>
    </Container>
  );
};

export default EditProductPage;
