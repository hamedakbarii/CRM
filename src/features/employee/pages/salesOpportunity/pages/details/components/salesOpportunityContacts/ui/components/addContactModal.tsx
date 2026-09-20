import { useForm } from "react-hook-form";
import { useAbortableCall } from "@/shared/hooks/useAbortableCall";
import { numberCheck } from "@/shared/lib/helper/numberCheck";
import toast from "@/shared/ui/toast";
import { DialogUI } from "@/shared/ui/dialogUI";
import { FormField } from "@/shared/ui/formField";
import { TextAreaUI } from "@/shared/ui/textAreaUI";
import { TextFieldUI } from "@/shared/ui/textFieldUI";
import {
  AutocompleteUI,
  IAutoCompleteUIOptions,
} from "@/shared/ui/autoCompleteUI";
import { SubmitButtons } from "@/shared/ui/submitButtons";

import { JobPosition } from "@/shared/constants/enums/jobPosition";
import { createOpportunityContact } from "../../services";
import { useParams } from "react-router-dom";
import { useEffect, useState } from "react";
import { getPositionsInOrganization } from "@/shared/services";
import { ILoadMoreParams } from "@/shared/constants/types";
import { getPrefixSelectList } from "@/features/employee/pages/SalesProspect/services";

interface AddCustomerContactProps {
  onClose: () => void;
  onContactAdded: () => Promise<void>;
}

interface IForm {
  fullName: string;
  position: string;
  phone: number;
  email: string;
  personPrefix: number;
}

export const AddContactModal = ({
  onClose,
  onContactAdded,
}: AddCustomerContactProps) => {
  const [positionOptions, setPositionOptions] = useState<any>();
  const [prefixOptions, setPrefixOptions] = useState<
    IAutoCompleteUIOptions<string, number>[]
  >([]);

  const {
    control,
    formState: { errors },
    handleSubmit,
    reset,
  } = useForm<any>({
    defaultValues: {
      fullName: "",
      positionInTheCenter: String(JobPosition.None),
      cellPhoneNumber: "",
      phone: "",
      emailAddress: "",
    },
  });

  const handleClose = () => {
    reset();
    onClose();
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

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    loadPositionOptions();
  }, []);

  const params = useParams();
  const id = params.id;

  const { isPending, onSubmit } = useAbortableCall(
    async (values: IForm) => {
      const { data } = await createOpportunityContact(Number(id), {
        fullName: values.fullName,
        position: values.position,
        phone: values.phone,
        email: values.email,
        personPrefix: values.personPrefix,
        isPrimaryForSoftware: true,
        sendMessage: true,
      });
      toast.success(data);
      void onContactAdded();
      handleClose();
    },
    (error) => console.error("ERROR_IN_ADDING_CUSTOMER_CONTACT_FORM", error),
  );

  return (
    <DialogUI
      open
      title="افزودن مخاطب فرصت"
      onClose={handleClose}
      contentClassName="!pb-14 !pt-4"
    >
      <form
        onSubmit={handleSubmit(onSubmit)}
        className="grid grid-cols-1 sm:grid-cols-2 gap-3"
      >
        <div className="grid grid-cols-[minmax(150px,170px)_1fr] items-start gap-2 lg:col-span-2">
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
          {/* name */}
          <div className="space-y-1! w-full">
            <FormField
              control={control}
              name="fullName"
              errors={errors}
              renderField={(field) => (
                <TextAreaUI
                  {...field}
                  fullWidth
                  disabled={isPending}
                  label="نام"
                  required
                />
              )}
            />
          </div>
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
                  positionOptions?.find((o) => o.value === field.value) || null
                }
                onChange={(o) => field.onChange(o ? o.value : null)}
                required
              />
            )}
          />
        </div>

        {/* phone */}
        <div className="space-y-1!">
          <FormField
            control={control}
            name="phone"
            errors={errors}
            renderField={(field) => (
              <TextFieldUI
                {...field}
                required
                disabled={isPending}
                label="شماره همراه"
                onChange={(v) => numberCheck(v, field.onChange)}
              />
            )}
          />
        </div>

        {/* e-mail */}
        <div className="space-y-1! col-span-2">
          <FormField
            control={control}
            name="email"
            errors={errors}
            renderField={(field) => (
              <TextFieldUI
                {...field}
                disabled={isPending}
                type="email"
                label="ایمیل"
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
