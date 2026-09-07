import { useForm } from "react-hook-form";
import { useAbortableCall } from "@/shared/hooks/useAbortableCall";
import { numberCheck } from "@/shared/lib/helper/numberCheck";
import toast from "@/shared/ui/toast";
import { DialogUI } from "@/shared/ui/dialogUI";
import { FormField } from "@/shared/ui/formField";
import { TextAreaUI } from "@/shared/ui/textAreaUI";
import { TextFieldUI } from "@/shared/ui/textFieldUI";
import { AutocompleteUI } from "@/shared/ui/autoCompleteUI";
import { SubmitButtons } from "@/shared/ui/submitButtons";

import { JobPosition } from "@/shared/constants/enums/jobPosition";
import { createOpportunityContact } from "../../services";
import { useParams } from "react-router-dom";
import { useEffect, useState } from "react";
import { getPositionsInOrganization } from "@/shared/services";
import { ILoadMoreParams } from "@/shared/constants/types";

interface AddCustomerContactProps {
  onClose: () => void;
  onContactAdded: () => Promise<void>;
}

interface IForm {
  fullName: string;
  position: string;
  phone: number;
  email: string;
}

export const AddContactModal = ({
  onClose,
  onContactAdded,
}: AddCustomerContactProps) => {
  const [positionOptions, setPositionOptions] = useState<any>();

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
        position: String(values.position),
        phone: values.phone,
        emailAddress: values.email,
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
        {/* name */}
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
                disabled={isPending}
                label="شماره همراه"
                onChange={(v) => numberCheck(v, field.onChange)}
              />
            )}
          />
        </div>

        {/* e-mail */}
        <div className="space-y-1!">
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
