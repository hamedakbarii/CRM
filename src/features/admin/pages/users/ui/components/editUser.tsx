import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";

import { useAbortableCall } from "@/shared/hooks/useAbortableCall";
import { numberCheck } from "@/shared/lib/helper/numberCheck";
import { editUser } from "../../services";

import toast from "@/shared/ui/toast";
import { DialogUI } from "@/shared/ui/dialogUI";
import { FormField } from "@/shared/ui/formField";
import { TextFieldUI } from "@/shared/ui/textFieldUI";
import { SubmitButtons } from "@/shared/ui/submitButtons";
import { FileUploadUI } from "@/shared/ui/fileUploadUI";

import { useUsersCtx } from "../context/hooks";

import { AddUserSchema } from "../../schema";
import { PasswordFieldUI } from "@/shared/ui/passwordFieldUI";
import { FolderFileTypes } from "@/shared/constants/enums/folderFileTypes";
import { ICONS } from "@/shared/constants/icons";

interface EditUserProps {
  onClose: () => void;
}

const EditUserSchema = AddUserSchema.omit({
  password: true,
  email: true,
}).extend({
  email: z.email("ایمیل نامعتبر است").min(1, "ایمیل الزامیست"),
  password: z.string().nullable().optional(),
});

type IForm = z.infer<typeof EditUserSchema>;

export const EditUser = ({ onClose }: EditUserProps) => {
  const {
    states: { user },
    handlers: { getUsersList },
  } = useUsersCtx();
  const {
    control,
    formState: { errors },
    handleSubmit,
    reset,
  } = useForm<IForm>({
    defaultValues: {
      name: user?.name ?? "",
      email: user?.email ?? "",
      userName: user?.userName ?? "",
      phoneNumber: user?.phoneNumber ?? "",
      password: null,
      file: null,
    },
    resolver: zodResolver(EditUserSchema),
  });

  const handleClose = () => {
    reset();
    onClose();
  };

  const { isPending, onSubmit } = useAbortableCall(
    async (values: IForm, { signal }) => {
      if (!user) return null;

      let picture: string | undefined;
      let pictureExtension: string | undefined;
      const file = values.file;
      if (file && typeof file !== "string") {
        picture = file.base64;
        pictureExtension = `.${(
          file.path.split(".").pop() || "png"
        ).toLocaleLowerCase()}`;
      }

      const { message } = await editUser(
        {
          id: user.userId,
          name: values.name,
          userName: values.userName ?? undefined,
          email: values.email,
          password: values.password ?? undefined,
          phoneNumber: values.phoneNumber ?? undefined,
          picture:
            picture && pictureExtension
              ? {
                  picture,
                  pictureExtension,
                  type: FolderFileTypes.User,
                }
              : undefined,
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
    (error) => console.error("ERROR_IN_EDITING_USER_FORM", error)
  );

  return (
    <DialogUI
      open
      title={`ویرایش کاربر ${user?.name}`}
      onClose={handleClose}
      contentClassName="!pb-16 !pt-4"
    >
      <form
        onSubmit={handleSubmit(onSubmit)}
        className="grid grid-cols-1 sm:grid-cols-2 gap-3"
      >
        <div className="!space-y-1 w-full sm:col-span-2">
          <FormField
            control={control}
            name="file"
            errors={errors}
            renderField={(field) => (
              <FileUploadUI
                {...field}
                disabled={isPending}
                className="size-36 min-h-fit rounded-full"
                imageClassName="size-[118px]"
                fileWrapperClassName="mx-auto w-fit"
                inputLabel={<ICONS.Image />}
              />
            )}
          />
        </div>
        <div className="!space-y-1">
          <FormField
            control={control}
            name="name"
            errors={errors}
            renderField={(field) => (
              <TextFieldUI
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
                required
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
