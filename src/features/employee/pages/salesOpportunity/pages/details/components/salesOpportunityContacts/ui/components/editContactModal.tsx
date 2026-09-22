import { z } from "zod";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
// import { Checkbox, FormControlLabel } from "@mui/material";

import { editCustomerContact } from "@/shared/modules/customerContacts/services";
import { useAbortableCall } from "@/shared/hooks/useAbortableCall";
import { numberCheck } from "@/shared/lib/helper/numberCheck";

import toast from "@/shared/ui/toast";
import { DialogUI } from "@/shared/ui/dialogUI";
import { FormField } from "@/shared/ui/formField";
import { TextAreaUI } from "@/shared/ui/textAreaUI";
import { AutocompleteUI } from "@/shared/ui/autoCompleteUI";
import { SubmitButtons } from "@/shared/ui/submitButtons";

import { AddCustomerContactSchema } from "@/shared/modules/customerContacts/schema";
import {
  JobPosition,
  JobPositionLabels,
} from "@/shared/constants/enums/jobPosition";
import { getOpportunityContactsById } from "../../services";
import { useEffect, useState } from "react";
import { useSalesOpportunityContact } from "../context/hooks";

interface EditCustomerContactProps {
  onClose: () => void;
}

interface IData {
  customerId: number;
  email: string;
  fullName: string;
  id: number;
  isPrimaryForSoftware: boolean;
  phone: string;
  position: number;
  sendMessage: boolean;
}

interface IPositionResponse {
  value?: number;
  id?: number;
  key?: number;
  label?: string;
}

const jobPositionOptions = Object.entries(JobPosition)
  .filter(([, v]) => typeof v === "number")
  .map(([, v]) => ({
    label: JobPositionLabels[v as JobPosition],
    value: v as JobPosition,
  }));
type IForm = z.infer<typeof AddCustomerContactSchema>;

export const EditOpportunityContactModal = ({
  onClose,
}: EditCustomerContactProps) => {
  const {
    states: { selectedContact },
  } = useSalesOpportunityContact();

  const [data, setData] = useState<IData>();

  const fetchData = async () => {
    try {
      const response = await getOpportunityContactsById(selectedContact.id);
      const contact = response?.data;
      if (!contact) return;

      const position = contact.position;
      const positionResponse = position as IPositionResponse;
      const positionValue =
        typeof position === "number"
          ? position
          : jobPositionOptions.find(
              (option) => option.label === positionResponse.label,
            )?.value;

      setData({
        ...contact,
        position:
          positionValue ??
          positionResponse.value ??
          positionResponse.id ??
          positionResponse.key ??
          JobPosition.None,
      });
    } catch (err) {
      console.log(err);
    }
  };

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    fetchData();
  }, []);

  const {
    control,
    formState: { errors },
    handleSubmit,
    reset,
  } = useForm<IForm>({
    defaultValues: {
      fullName: data?.fullName,
      email: data?.email ? data?.email : null,
      phone: data?.phone ?? "",
      position: data?.position ?? JobPosition.None,
      isPrimaryForSoftware: data?.isPrimaryForSoftware ?? false,
    },
    resolver: zodResolver(AddCustomerContactSchema),
  });

  useEffect(() => {
    if (!data) return;

    reset({
      fullName: data.fullName,
      email: data.email || null,
      phone: data.phone,
      position: data.position,
      isPrimaryForSoftware: data.isPrimaryForSoftware,
    });
  }, [data, reset]);

  const handleClose = () => {
    reset();
    onClose();
  };

  const { isPending, onSubmit } = useAbortableCall(
    async (values: IForm, { signal }) => {
      if (!data) return;

      const response = await editCustomerContact(
        {
          id: data.id,
          fullName: values.fullName,
          isPrimaryForSoftware: values.isPrimaryForSoftware,
          phone: values.phone,
          position: values.position,
          email: values.email ?? undefined,
        },
        {
          signal,
        },
      );

      return response.message ?? response.data?.[0];
    },
    (message) => {
      if (message) toast.success(message);
      handleClose();
    },
    (error) => console.error("ERROR_IN_ADDING_CUSTOMER_CONTACT_FORM", error),
  );

  return (
    <DialogUI
      open
      title={`ویرایش مخاطب ${data?.fullName}`}
      onClose={handleClose}
      contentClassName="!pb-14 !pt-4"
    >
      <form
        onSubmit={handleSubmit(onSubmit)}
        className="grid grid-cols-1 sm:grid-cols-2 gap-3"
      >
        <div className="!space-y-1">
          <FormField
            control={control}
            name="fullName"
            errors={errors}
            renderField={(field) => (
              <TextAreaUI
                {...field}
                disabled={isPending}
                label="نام"
                required
              />
            )}
          />
        </div>
        <div className="!space-y-1">
          <FormField
            control={control}
            name="phone"
            errors={errors}
            renderField={(field) => (
              <TextAreaUI
                {...field}
                disabled={isPending}
                label="شماره تلفن"
                onChange={(v) => numberCheck(v, field.onChange)}
                required
              />
            )}
          />
        </div>
        <div className="!space-y-1">
          <FormField
            control={control}
            name="position"
            errors={errors}
            renderField={(field) => (
              <AutocompleteUI
                {...field}
                disabled={isPending}
                label="نقش"
                selectOption={jobPositionOptions}
                value={
                  jobPositionOptions.find((o) => o.value === field.value) ||
                  null
                }
                onChange={(o) => field.onChange(o ? o.value : null)}
                required
              />
            )}
          />
        </div>

        <div className="!space-y-1">
          <FormField
            control={control}
            name="email"
            errors={errors}
            renderField={(field) => (
              <TextAreaUI
                {...field}
                disabled={isPending}
                type="email"
                label="ایمیل"
                onChange={(v) => numberCheck(v, field.onChange)}
              />
            )}
          />
        </div>

        {/* <div className="!space-y-1">
          <FormField
            control={control}
            name="isPrimaryForSoftware"
            errors={errors}
            renderField={(field) => (
              <FormControlLabel
                disabled={isPending}
                label="مسئول استفاده از نرم‌افزار"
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
        </div> */}

        <div className="absolute right-1/2 translate-x-1/2 bottom-0 flex items-center justify-center gap-2 sm:col-span-2">
          <SubmitButtons
            loading={isPending}
            disabled={isPending}
            cancelLabel="لغو"
            onCancel={handleClose}
          />
        </div>
      </form>
    </DialogUI>
  );
};
