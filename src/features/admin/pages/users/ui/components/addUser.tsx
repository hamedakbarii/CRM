import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";

import { useAbortableCall } from "@/shared/hooks/useAbortableCall";
import { numberCheck } from "@/shared/lib/helper/numberCheck";
import { createUser } from "../../services";

import toast from "@/shared/ui/toast";
import { DialogUI } from "@/shared/ui/dialogUI";
import { FormField } from "@/shared/ui/formField";
import { TextFieldUI } from "@/shared/ui/textFieldUI";
import { SubmitButtons } from "@/shared/ui/submitButtons";
import { PasswordFieldUI } from "@/shared/ui/passwordFieldUI";

import { useUsersCtx } from "../context/hooks";

import { AddUserSchema } from "../../schema";

interface AddUserProps {
  onClose: () => void;
}

type IForm = z.infer<typeof AddUserSchema>;

export const AddUser = ({ onClose }: AddUserProps) => {
  const {
    handlers: { getUsersList },
  } = useUsersCtx();
  const {
    control,
    formState: { errors },
    handleSubmit,
    reset,
  } = useForm<IForm>({
    defaultValues: {
      name: "",
      userName: "",
      email: "",
      password: "",
      phoneNumber: "",
    },
    resolver: zodResolver(AddUserSchema),
  });

  const handleClose = () => {
    reset();
    onClose();
  };

  const { isPending, onSubmit } = useAbortableCall(
    async (values: IForm, { signal }) => {
      const { message } = await createUser(
        {
          name: values.name,
          userName: values.userName,
          email: values.email,
          password: values.password,
          phoneNumber: values.phoneNumber ?? undefined,
        },
        {
          signal,
        }
      );

      return message;
    },
    (message) => {
      if (message) toast.success(message);

      getUsersList({});
      handleClose();
    },
    (error) => console.error("ERROR_IN_ADDING_USER_FORM", error)
  );

  return (
    <DialogUI
      open
      title="افزودن کاربر"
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
            name="name"
            errors={errors}
            renderField={(field) => (
              <TextFieldUI {...field} disabled={isPending} label="نام" />
            )}
          />
        </div>
        <div className="!space-y-1">
          <FormField
            control={control}
            name="userName"
            errors={errors}
            renderField={(field) => (
              <TextFieldUI {...field} disabled={isPending} label="نام کاربری" />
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
            name="password"
            errors={errors}
            renderField={(field) => (
              <PasswordFieldUI
                {...field}
                disabled={isPending}
                placeholder="****"
                label="رمز عبور"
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
