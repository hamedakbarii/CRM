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

interface EditEmployeeProps {
  onClose: () => void;
}

type IForm = z.infer<typeof EditEmployeeSchema>;

const positionOptions = Object.entries(JobPosition)
  .filter(([, v]) => typeof v === "number")
  .map(([, v]) => ({
    label: JobPositionLabels[v as JobPosition],
    value: v as JobPosition,
  }));

export const EditEmployee = ({ onClose }: EditEmployeeProps) => {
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
      jobPosition: employee?.position
        ? employee.position.map((p) => ({
            label: JobPositionLabels[p],
            value: p,
          }))
        : [],
      email: employee?.email ?? "",
      phoneNumber: employee?.phoneNumber ?? "",
      name: employee?.employeeName,
    },
    resolver: zodResolver(EditEmployeeSchema),
  });

  const handleClose = () => {
    reset();
    onClose();
  };

  const { isPending, onSubmit } = useAbortableCall(
    async (values: IForm, { signal }) => {
      if (!employee) return null;

      const { message } = await editEmployee(
        {
          id: employee.employeeId,
          position: values.jobPosition.map((o) => o.value),
          userId: employee.userId,
          email: values.email,
          phoneNumber: values.phoneNumber,
          name: values.name,
        },
        {
          signal,
        },
      );

      return message;
    },
    (message) => {
      if (message) toast.success(message);

      getEmployeesList({});
      handleClose();
    },
    (error) => console.error("ERROR_IN_EDITING_EMPLOYEE", error),
  );

  return (
    <DialogUI
      open
      title={`ویرایش کارمند ${employee?.employeeName}`}
      onClose={handleClose}
      contentClassName="!pb-16 !pt-4"
    >
      <form
        onSubmit={handleSubmit(onSubmit)}
        className="grid grid-cols-1 sm:grid-cols-2 gap-3"
      >
        <div className="!space-y-1">
          <FormField
            control={control}
            // name="employeeName"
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
                placeholder="examole@gmail.com"
                label="ایمیل"
              />
            )}
          />
        </div>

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
