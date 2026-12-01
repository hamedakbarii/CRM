import { z } from "zod";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";

import { useAbortableCall } from "@/shared/hooks/useAbortableCall";
import { editEmployee } from "../../services";
import { numberCheck } from "@/shared/lib/helper/numberCheck";

import toast from "@/shared/ui/toast";
import { DialogUI } from "@/shared/ui/dialogUI";
import { FormField } from "@/shared/ui/formField";
import { SubmitButtons } from "@/shared/ui/submitButtons";
import { TextFieldUI } from "@/shared/ui/textFieldUI";
import { AutocompleteMultipleUI } from "@/shared/ui/autocompleteMultipleUI";

import { useEmployeesCtx } from "../context/hooks";

import { EditEmployeeSchema } from "../../schemas";
import {
  JobPosition,
  JobPositionLabels,
} from "@/shared/constants/enums/jobPosition";

// --------------------------------------------------
// Types
// --------------------------------------------------

type IForm = z.infer<typeof EditEmployeeSchema>;

// --------------------------------------------------
// Constants
// --------------------------------------------------

const positionOptions = Object.entries(JobPosition)
  .filter(([, v]) => typeof v === "number")
  .map(([, v]) => ({
    label: JobPositionLabels[v as JobPosition],
    value: v as JobPosition,
  }));

// --------------------------------------------------
// Component
// --------------------------------------------------

export const EditEmployee = ({ onClose }: { onClose: () => void }) => {
  const {
    states: { employee },
    handlers: { getEmployeesList },
  } = useEmployeesCtx();

  const {
    control,
    formState: { errors },
    handleSubmit,
    reset,
  } = useForm<IForm>({
    defaultValues: {
      jobPosition:
        employee?.position?.map((p: any) => ({
          label: p.label,
          value: p.key,
        })) ?? [],
      email: employee?.email ?? "",
      phoneNumber: employee?.phoneNumber ?? "",
      name: employee?.employeeName ?? "",
    },
    resolver: zodResolver(EditEmployeeSchema) as any,
  });

  const handleClose = () => {
    reset();
    onClose();
  };

  // --------------------------------------------------
  // Submit
  // --------------------------------------------------

  const { isPending, onSubmit } = useAbortableCall(
    async (values: IForm, { signal }) => {
      if (!employee) return null;

      const { data } = await editEmployee(
        {
          id: employee.employeeId,
          position: values.jobPosition.map((o) => o.value),
          userId: employee.userId,
          email: values.email,
          phoneNumber: values.phoneNumber,
          name: values.name,
          permissions: employee.permissions ?? [],
          contentPermissions: employee.contentPermissions ?? [],
        },
        {
          signal,
        },
      );

      return data;
    },
    (data) => {
      if (data) toast.success(data);

      getEmployeesList({});
      handleClose();
    },
    (error) => console.error("ERROR_IN_EDITING_EMPLOYEE", error),
  );

  // --------------------------------------------------
  // UI
  // --------------------------------------------------

  return (
    <DialogUI
      open
      title={`ویرایش کارمند ${employee?.employeeName}`}
      onClose={handleClose}
      contentClassName="!pb-16 !pt-4"
      maxWidth="md"
    >
      <form
        onSubmit={handleSubmit(onSubmit)}
        className="grid grid-cols-1 sm:grid-cols-2 gap-3"
      >
        {/* Name */}

        <div className="!space-y-1">
          <FormField
            control={control}
            name="name"
            errors={errors}
            renderField={(field) => (
              <TextFieldUI
                {...field}
                disabled={isPending}
                type="text"
                placeholder=""
                label="نام"
              />
            )}
          />
        </div>

        {/* Job Position */}

        <div className="!space-y-1">
          <FormField
            control={control}
            name="jobPosition"
            errors={errors}
            renderField={(field) => (
              <AutocompleteMultipleUI
                {...field}
                disabled={isPending}
                selectOption={positionOptions}
                label="نقش"
                limitTags={1}
                required
              />
            )}
          />
        </div>

        {/* Email */}

        <div className="!space-y-1">
          <FormField
            control={control}
            name="email"
            errors={errors}
            renderField={(field) => (
              <TextFieldUI
                {...field}
                disabled={isPending}
                type="email"
                placeholder="example@gmail.com"
                label="ایمیل"
              />
            )}
          />
        </div>

        {/* Phone Number */}

        <div className="!space-y-1">
          <FormField
            control={control}
            name="phoneNumber"
            errors={errors}
            renderField={(field) => (
              <TextFieldUI
                {...field}
                disabled={isPending}
                placeholder="...09"
                label="شماره همراه"
                onChange={(v) => numberCheck(v, field.onChange)}
                slotProps={{
                  htmlInput: {
                    maxLength: 11,
                  },
                }}
              />
            )}
          />
        </div>

        {/* Submit Buttons */}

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
