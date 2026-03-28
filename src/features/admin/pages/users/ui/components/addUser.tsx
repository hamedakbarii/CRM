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
import { FileUploadUI } from "@/shared/ui/fileUploadUI";
import { AutocompleteMultipleUI } from "@/shared/ui/autocompleteMultipleUI";
import { useUsersCtx } from "../context/hooks";
import { AddUserSchema } from "../../schema";
import { FolderFileTypes } from "@/shared/constants/enums/folderFileTypes";
import { ICONS } from "@/shared/constants/icons";
import { useState, useEffect } from "react";
import { IAutoCompleteUIOptions } from "@/shared/ui/autoCompleteUI";
import { User, UserLabelFa } from "@/shared/constants/enums/user";

interface AddUserProps {
  onClose: () => void;
}

type IForm = z.infer<typeof AddUserSchema>;

export const AddUser = ({ onClose }: AddUserProps) => {
  const {
    handlers: { getUsersList },
  } = useUsersCtx();

  const [rolesOptions, setRolesOptions] = useState<
    IAutoCompleteUIOptions<string, User>[]
  >([]);

  const {
    control,
    formState: { errors },
    handleSubmit,
    reset,
  } = useForm<IForm>({
    defaultValues: {
      name: "",
      userName: null,
      email: null,
      password: "",
      phoneNumber: null,
      file: null,
      roles: [], // مقداردهی اولیه نقش‌ها
    },
    resolver: zodResolver(AddUserSchema),
  });

  const loadRolesOptions = async () => {
    const options = Object.entries(UserLabelFa)
      .filter(([key]) => isNaN(Number(key)) === false)
      .map(([key, label]) => ({
        label: label,
        value: Number(key) as User,
      }));

    setRolesOptions(options);
  };

  useEffect(() => {
    const fetchData = async () => {
      await loadRolesOptions();
    };
    fetchData();
  }, []);

  const handleClose = () => {
    reset();
    onClose();
  };

  const { isPending, onSubmit } = useAbortableCall(
    async (values: IForm, { signal }) => {
      let picture: string | undefined;
      let pictureExtension: string | undefined;
      const file = values.file;
      if (file && typeof file !== "string") {
        picture = file.base64;
        pictureExtension = `.${(
          file.path.split(".").pop() || "png"
        ).toLocaleLowerCase()}`;
      }

      // تبدیل Enum به عدد برای ارسال به سرور
      const rolesToSend = values.roles
        ? values.roles.map((r) => Number(r))
        : undefined;

      const { message } = await createUser(
        {
          name: values.name,
          userName: values.userName ?? undefined,
          email: values.email ?? undefined,
          password: values.password,
          phoneNumber: values.phoneNumber ?? undefined,
          roles: rolesToSend,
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
        <div className="!space-y-1">
          <FormField
            control={control}
            name="roles"
            errors={errors}
            renderField={(field) => (
              <AutocompleteMultipleUI
                disabled={isPending}
                label="نقش‌ها"
                selectOption={rolesOptions}
                // تبدیل آرایه Enum به آرایه آبجکت‌ها برای نمایش
                value={(field.value ?? [])
                  .map((val) => rolesOptions.find((opt) => opt.value === val))
                  .filter(
                    (item): item is IAutoCompleteUIOptions<string, User> =>
                      item !== undefined
                  )}
                // دریافت آرایه آبجکت‌ها و تبدیل به آرایه Enum
                onChange={(newValue) => {
                  const values = newValue.map((item) => item.value);
                  field.onChange(values);
                }}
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
            name="password"
            errors={errors}
            renderField={(field) => (
              <PasswordFieldUI
                {...field}
                disabled={isPending}
                placeholder="****"
                label="رمز عبور"
                required
              />
            )}
          />
        </div>
        <div className="!space-y-1">
          <FormField
            control={control}
            name="roles"
            errors={errors}
            renderField={(field) => (
              <AutocompleteMultipleUI
                disabled={isPending}
                label="نقش‌ها"
                selectOption={rolesOptions}
                // تبدیل آرایه Enum به آرایه آبجکت‌ها برای نمایش
                value={(field.value ?? [])
                  .map((val) => rolesOptions.find((opt) => opt.value === val))
                  .filter(
                    (item): item is IAutoCompleteUIOptions<string, User> =>
                      item !== undefined
                  )}
                // دریافت آرایه آبجکت‌ها و تبدیل به آرایه Enum
                onChange={(newValue) => {
                  const values = newValue.map((item) => item.value);
                  field.onChange(values);
                }}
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
            name="password"
            errors={errors}
            renderField={(field) => (
              <PasswordFieldUI
                {...field}
                disabled={isPending}
                placeholder="****"
                label="رمز عبور"
                required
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
