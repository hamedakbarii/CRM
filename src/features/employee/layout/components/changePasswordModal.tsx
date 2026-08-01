import http from "@/app/config/intereptor";
import { IResBase } from "@/app/config/intereptor/base";
import { useAbortableCall } from "@/shared/hooks/useAbortableCall";
import { DialogUI } from "@/shared/ui/dialogUI";
import { FormField } from "@/shared/ui/formField";
import { SubmitButtons } from "@/shared/ui/submitButtons";
import { TextFieldUI } from "@/shared/ui/textFieldUI";
import { AxiosRequestConfig } from "axios";
import { useForm } from "react-hook-form";
import toast from "react-hot-toast";

interface IChangePasswordProps {
  onClose: () => void;
}

export default function ChangePasswordModal({ onClose }: IChangePasswordProps) {
  const {
    handleSubmit,
    control,
    formState: { errors },
  } = useForm<any>({
    defaultValues: {
      currentPassword: "",
      newPassword: "",
      confirmPassword: "",
    },
  });

  const changePassword = async (
    body: any,
    config?: AxiosRequestConfig<any>,
  ) => {
    const res = await http.post<IResBase<any>>(
      "V1/Users/ChangePassword",
      body,
      config,
    );
    return res.data;
  };

  const { isPending, onSubmit } = useAbortableCall(
    async (values: any, { signal }) => {
      const { data } = await changePassword(
        {
          currentPassword: values.currentPassword,
          newPassword: values.newPassword,
          confirmPassword: values.confirmPassword,
        },
        {
          signal,
        },
      );

      return data;
    },
    (data) => {
      toast.success(data);
      onClose();
    },
    (error) => console.error("ERROR_IN_ADDING_CUSTOMER_FORM", error),
  );

  const onerror = (err) => {
    console.log(err);
  };

  return (
    <DialogUI title="تغییر رمز عبور" onClose={onClose} open>
      <form onSubmit={handleSubmit(onSubmit, onerror)} className="grid gap-2">
        <div className="space-y-1!">
          <FormField
            control={control}
            name="currentPassword"
            errors={errors}
            renderField={(field) => (
              <TextFieldUI
                {...field}
                disabled={isPending}
                fullWidth
                label="رمز عبور فعلی"
              />
            )}
          />
        </div>

        <div className="space-y-1!">
          <FormField
            control={control}
            name="newPassword"
            errors={errors}
            renderField={(field) => (
              <TextFieldUI
                {...field}
                disabled={isPending}
                fullWidth
                label="رمز عبور جدید"
              />
            )}
          />
        </div>

        <div className="space-y-1!">
          <FormField
            control={control}
            name="confirmPassword"
            errors={errors}
            renderField={(field) => (
              <TextFieldUI
                {...field}
                disabled={isPending}
                fullWidth
                label="تایید رمز عبور"
              />
            )}
          />
        </div>

        <SubmitButtons onCancel={onClose} />
      </form>
    </DialogUI>
  );
}
