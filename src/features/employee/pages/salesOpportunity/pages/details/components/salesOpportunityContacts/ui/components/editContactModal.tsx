/* eslint-disable react-hooks/set-state-in-effect */
import { z } from "zod";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { editCustomerContact } from "@/shared/modules/customerContacts/services";
import { useAbortableCall } from "@/shared/hooks/useAbortableCall";
import { numberCheck } from "@/shared/lib/helper/numberCheck";
import toast from "@/shared/ui/toast";
import { DialogUI } from "@/shared/ui/dialogUI";
import { FormField } from "@/shared/ui/formField";
import { TextAreaUI } from "@/shared/ui/textAreaUI";
import {
  AutocompleteUI,
  IAutoCompleteUIOptions,
} from "@/shared/ui/autoCompleteUI";
import { SubmitButtons } from "@/shared/ui/submitButtons";
import { AddCustomerContactSchema } from "@/shared/modules/customerContacts/schema";
import { JobPosition } from "@/shared/constants/enums/jobPosition";
import { getOpportunityContactsById } from "../../services";
import { useEffect, useState } from "react";
import { useSalesOpportunityContact } from "../context/hooks";
import { getPrefixSelectList } from "@/features/employee/pages/SalesProspect/services";
import { ILoadMoreParams } from "@/shared/constants/types";
import { getPositionsInOrganization } from "@/shared/services";

interface EditCustomerContactProps {
  onClose: () => void;
  onContactUpdated: () => Promise<void> | void;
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
  personPrefix: {
    key: number;
    label: string;
  };
}

interface IPositionResponse {
  key?: number;
  label?: string;
}

type IForm = z.infer<typeof AddCustomerContactSchema>;

export const EditOpportunityContactModal = ({
  onClose,
  onContactUpdated,
}: EditCustomerContactProps) => {
  const {
    states: { selectedContact },
  } = useSalesOpportunityContact();

  const [positionOptions, setPositionOptions] = useState<
    IAutoCompleteUIOptions<string, number>[]
  >([]);
  const [data, setData] = useState<IData>();
  const [prefixOptions, setPrefixOptions] = useState<
    IAutoCompleteUIOptions<string, number>[]
  >([]);

  const loadGenderOptions = async (
    params: ILoadMoreParams,
    signal?: AbortSignal,
  ) => {
    const { data } = await getPrefixSelectList(
      {
        Q: params.searchedValue,
        PageNumber: params.PageNumber,
        PageSize: params.PageSize,
      },
      { signal },
    );

    if (!data) return;

    const newOptions = data.map((d) => ({
      label: d.label,
      value: d.key,
    }));

    setPrefixOptions((prev) => {
      const merged =
        params.PageNumber === 1 ? newOptions : [...prev, ...newOptions];

      return merged.filter(
        (item, index, self) =>
          index === self.findIndex((x) => x.value === item.value),
      );
    });

    return data;
  };

  const loadPositionOptions = async (
    _params?: ILoadMoreParams,
    signal?: AbortSignal,
  ) => {
    const { data } = await getPositionsInOrganization({ signal });

    if (!data) return undefined;

    const options = data.map((d) => ({
      label: d.label,
      value: d.key,
    }));

    setPositionOptions(options);
    return data;
  };

  const fetchData = async () => {
    try {
      const [contactResponse, positionsResponse] = await Promise.all([
        getOpportunityContactsById(selectedContact.id),
        getPositionsInOrganization({}),
      ]);

      const contact = contactResponse?.data;
      if (!contact) return;

      const options = (positionsResponse.data ?? []).map((d) => ({
        label: d.label,
        value: d.key,
      }));
      setPositionOptions(options);

      const position = contact.position;
      const positionResponse = position as IPositionResponse;

      const positionValue =
        typeof position === "number"
          ? position
          : options.find((o) => o.value === positionResponse.key)?.value;

      setData({
        ...contact,
        position: positionValue ?? positionResponse.key ?? JobPosition.None,
      });
    } catch (err) {
      console.log(err);
    }
  };

  const {
    control,
    formState: { errors },
    handleSubmit,
    reset,
  } = useForm<IForm>({
    defaultValues: {
      fullName: "",
      email: "",
      phone: "",
      position: undefined,
      isPrimaryForSoftware: false,
      personPrefix: undefined,
    },
    resolver: zodResolver(AddCustomerContactSchema) as any,
  });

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
          isPrimaryForSoftware: true,
          phone: values.phone,
          position: values.position,
          email: values.email ?? undefined,
          personPrefix: values?.personPrefix,
          sendMessage: true,
        },
        {
          signal,
        },
      );

      await onContactUpdated();

      return response.message ?? response.data?.[0];
    },
    (message) => {
      if (message) toast.success(message);
      handleClose();
    },
    (error) => console.error("ERROR_IN_ADDING_CUSTOMER_CONTACT_FORM", error),
  );

  useEffect(() => {
    if (!data) return;

    reset({
      fullName: data.fullName,
      email: data.email || null,
      phone: data.phone,
      position: data.position,
      isPrimaryForSoftware: data.isPrimaryForSoftware,
      personPrefix: data?.personPrefix?.key,
    });
  }, [data, reset]);

  useEffect(() => {
    fetchData();
  }, []);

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
        {/* prefix */}
        <div className="space-y-1!">
          <FormField
            control={control}
            name="personPrefix"
            errors={errors}
            renderField={(field) => (
              <AutocompleteUI
                {...field}
                selectOption={prefixOptions}
                value={
                  prefixOptions.find((x) => x.value === field.value) ?? null
                }
                required
                label="پیشوند"
                onLoadMore={loadGenderOptions}
                onChange={(option) => field.onChange(option?.value)}
              />
            )}
          />
        </div>

        <div className="space-y-1!">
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

        <div className="space-y-1!">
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

        {/* position */}
        <div className="space-y-1!">
          <FormField
            control={control}
            name="position"
            errors={errors}
            renderField={(field) => (
              <AutocompleteUI
                {...field}
                disabled={isPending}
                label="سمت"
                selectOption={positionOptions}
                value={
                  positionOptions.find((o) => o.value === field.value) ?? null
                }
                onLoadMore={loadPositionOptions}
                onChange={(o) => field.onChange(o ? o.value : null)}
                required
              />
            )}
          />
        </div>

        {/* email */}
        <div className="space-y-1!">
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
