import { useForm } from "react-hook-form";
// import { Checkbox, FormControlLabel } from "@mui/material";
import { useAbortableCall } from "@/shared/hooks/useAbortableCall";
import { numberCheck } from "@/shared/lib/helper/numberCheck";
import toast from "@/shared/ui/toast";
import { DialogUI } from "@/shared/ui/dialogUI";
import { FormField } from "@/shared/ui/formField";
import { TextAreaUI } from "@/shared/ui/textAreaUI";
import { TextFieldUI } from "@/shared/ui/textFieldUI";
import { AutocompleteUI } from "@/shared/ui/autoCompleteUI";
import { SubmitButtons } from "@/shared/ui/submitButtons";

import {
  JobPosition,
  // JobPositionLabels,
} from "@/shared/constants/enums/jobPosition";
import { createOpportunityContact } from "../../services";
import { useParams } from "react-router-dom";
import { useAppSelector } from "@/app/store/hooks/useAppSelector";
import { useEffect, useState } from "react";
import { getPositionsInOrganization } from "@/shared/services";
import { ILoadMoreParams } from "@/shared/constants/types";

interface AddCustomerContactProps {
  onClose: () => void;
  onContactAdded: () => Promise<void>;
}

interface IForm {
  fullName: string;
  nationalCode: number;
  positionInTheCenter: string;
  cellPhoneNumber: number;
  phoneNumber: number;
  emailAddress: string;
  address: string;
  employeeId: number;
  follower: string;
}

// const jobPositionOptions = Object.entries(JobPosition)
//   .filter(([, v]) => typeof v === "number")
//   .map(([, v]) => ({
//     label: JobPositionLabels[v as JobPosition],
//     value: String(v),
//   }));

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
      nationalCode: "",
      positionInTheCenter: String(JobPosition.None),
      cellPhoneNumber: "",
      phoneNumber: "",
      emailAddress: "",
      address: "",
      follower: "false",
    },
    // resolver: zodResolver(AddCustomerContactSchema),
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

  const { userInfo } = useAppSelector((s) => s.user);

  const { isPending, onSubmit } = useAbortableCall(
    async (values: IForm) => {
      const response = await createOpportunityContact(Number(id), {
        fullName: values.fullName,
        nationalCode: values.nationalCode,
        positionInTheCenter: String(values.positionInTheCenter),
        cellPhoneNumber: values.cellPhoneNumber,
        phone: values.phoneNumber,
        emailAddress: values.emailAddress,
        address: values.address,
        employeeId: userInfo?.employeeId,
        follower: String(values.follower),
      });

      const message =
        response?.message ??
        (Array.isArray(response?.data) ? response.data[0] : response?.data);

      return message || "عملیات با موفقیت انجام شد";
    },
    (message) => {
      if (message) toast.success(message);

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

        {/* nationalCode */}
        <div className="space-y-1!">
          <FormField
            control={control}
            name="nationalCode"
            errors={errors}
            renderField={(field) => (
              <TextFieldUI
                {...field}
                disabled={isPending}
                label="کد ملی"
                onChange={(v) => numberCheck(v, field.onChange)}
              />
            )}
          />
        </div>

        {/* positionInTheCenter */}
        <div className="space-y-1!">
          <FormField
            control={control}
            name="positionInTheCenter"
            errors={errors}
            renderField={(field) => (
              <AutocompleteUI
                {...field}
                disabled={isPending}
                label="سمت"
                selectOption={positionOptions}
                value={
                  positionOptions.find((o) => o.value === field.value) || null
                }
                onChange={(o) => field.onChange(o ? o.value : null)}
                required
              />
            )}
          />
        </div>

        {/* cellPhoneNumber */}
        <div className="space-y-1!">
          <FormField
            control={control}
            name="cellPhoneNumber"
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

        {/* phoneNumber */}
        <div className="space-y-1!">
          <FormField
            control={control}
            name="phoneNumber"
            errors={errors}
            renderField={(field) => (
              <TextFieldUI
                {...field}
                disabled={isPending}
                label="شماره ثابت"
                onChange={(v) => numberCheck(v, field.onChange)}
              />
            )}
          />
        </div>

        {/* emailAddress */}
        <div className="space-y-1!">
          <FormField
            control={control}
            name="emailAddress"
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

        {/* address */}
        <div className="space-y-1! col-span-2">
          <FormField
            control={control}
            name="address"
            errors={errors}
            renderField={(field) => (
              <TextFieldUI {...field} disabled={isPending} label="آدرس" />
            )}
          />
        </div>

        {/* <div className="space-y-1!">
          <FormField
            control={control}
            name="follower"
            errors={errors}
            renderField={(field) => (
              <FormControlLabel
                disabled={isPending}
                label="پیرو فرصت"
                control={
                  <Checkbox
                    size="small"
                    checked={field.value === "true"}
                    onChange={(_, checked) => field.onChange(String(checked))}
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
