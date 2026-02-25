import { z } from "zod";
import { EditEmployeeSchema } from "../../schemas";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useAbortableCall } from "@/shared/hooks/useAbortableCall";
import { DialogUI } from "@/shared/ui/dialogUI";
import { FormField } from "@/shared/ui/formField";
import { TextFieldUI } from "@/shared/ui/textFieldUI";
import { SubmitButtons } from "@/shared/ui/submitButtons";
import { editEmployee } from "../../services";
import { useAppSelector } from "@/app/store/hooks/useAppSelector";
import toast from "@/shared/ui/toast";
import { useEmployeesCtx } from "../context/hooks";
import { AutocompleteCustom } from "@/shared/ui/autoCompleteUI";
import {
  JobPosition,
  JobPositionLabels,
} from "@/shared/constants/enums/jobPosition";
import { numberCheck } from "@/shared/lib/helper/numberCheck";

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
  const { userInfo } = useAppSelector((s) => s.user);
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
      name: employee?.employeeName ?? "",
      jobPosition: employee?.position ?? JobPosition.None,
      email: employee?.email ?? "",
      phoneNumber: employee?.phoneNumber ?? "",
    },
    resolver: zodResolver(EditEmployeeSchema),
  });

  const handleClose = () => {
    reset();
    onClose();
  };

  const { isPending, onSubmit } = useAbortableCall(
    async (values: IForm, { signal }) => {
      if (!userInfo || !employee) return null;

      const { message } = await editEmployee(
        {
          id: employee.employeeId,
          position: values.jobPosition,
          name: values.name,
          userId: userInfo.userId,
          email: values.email,
          phoneNumber: values.phoneNumber,
        },
        {
          signal,
        }
      );

      return message;
    },
    (message) => {
      if (message) toast.success(message);

      getEmployeesList({});
      handleClose();
    },
    (error) => console.error("ERROR_IN_CREATING_EMPLOYEE", error)
  );

  return (
    <DialogUI
      open
      title={`ویرایش کارمند ${employee?.employeeName}`}
      onClose={handleClose}
      contentClassName="!pb-12"
      maxWidth="xs"
    >
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-2">
        <div className="!space-y-1">
          <FormField
            control={control}
            name="name"
            errors={errors}
            renderField={(field) => <TextFieldUI {...field} label="نام" />}
          />
        </div>
        <div className="!space-y-1">
          <FormField
            control={control}
            name="email"
            errors={errors}
            renderField={(field) => <TextFieldUI {...field} label="ایمیل" />}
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
                label="شماره تلفن"
                onChange={(v) => numberCheck(v, field.onChange)}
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
              <AutocompleteCustom
                {...field}
                selectOption={positionOptions}
                value={
                  positionOptions.find((o) => o.value === field.value) || null
                }
                onChange={(o) => field.onChange(o ? o.value : null)}
                label="نقش"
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
