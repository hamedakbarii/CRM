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
import { ICONS } from "@/shared/constants/icons";
import { useState, useEffect, useMemo } from "react";
import { IAutoCompleteUIOptions } from "@/shared/ui/autoCompleteUI";
import { User, UserLabelFa } from "@/shared/constants/enums/user";
import { AutocompleteMultipleUI } from "@/shared/ui/autocompleteMultipleUI";
import {
  Permission,
  PermissionLabelFa,
} from "@/shared/constants/enums/permission";
import { pictureToFile } from "@/shared/lib/helper/pictureHelper";

interface EditUserProps {
  onClose: () => void;
}

const FileSchema = z.object({
  name: z.string(),
  type: z.string(),
  base64: z.string(),
  path: z.string(),
});

const EditUserSchema = AddUserSchema.omit({
  password: true,
  email: true,
  roles: true,
}).extend({
  email: z.string().email("ایمیل نامعتبر است").min(1, "ایمیل الزامیست"),
  password: z.string().nullable().optional(),
  roles: z.array(z.nativeEnum(User)).nullable().optional(),
  permissions: z.array(z.number()).nullable().optional(),
  // اجازه دادن به آرایه فایل‌ها که از FileUploadUI می‌آید
  file: FileSchema.or(z.string()).or(z.array(FileSchema)).nullable().optional(),
});

type IForm = z.infer<typeof EditUserSchema>;

export const EditUser = ({ onClose }: EditUserProps) => {
  const {
    states: { user },
    handlers: { getUsersList },
  } = useUsersCtx();

  const [rolesOptions, setrolesOptions] = useState<
    IAutoCompleteUIOptions<string, User>[]
  >([]);
  const [permissionsOptions, setPermissionsOptions] = useState<
    IAutoCompleteUIOptions<string, Permission>[]
  >([]);

  const initialPicture = useMemo(
    () => (user?.picture ? pictureToFile(user.picture) : null),
    [user?.picture],
  );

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
      file: initialPicture,
      roles: user?.roles ? (user.roles as User[]) : [],
      permissions: user?.permissions,
    },
    resolver: zodResolver(EditUserSchema),
  });

  const loadrolesOptions = async () => {
    const options = Object.entries(UserLabelFa)
      .filter(([key]) => isNaN(Number(key)) === false)
      .map(([key, label]) => ({
        label: label,
        value: Number(key) as User,
      }));

    setrolesOptions(options);
  };

  const loadPermissionsOptions = async () => {
    const options = Object.entries(PermissionLabelFa)
      .filter(([key]) => isNaN(Number(key)) === false)
      .map(([key, label]) => ({
        label: label,
        value: Number(key) as Permission,
      }));

    setPermissionsOptions(options);
  };

  useEffect(() => {
    const fetchData = async () => {
      await loadrolesOptions();
      await loadPermissionsOptions();
    };
    fetchData();
  }, []);

  const handleClose = () => {
    reset();
    onClose();
  };

  const { isPending, onSubmit } = useAbortableCall(
    async (values: IForm, { signal }) => {
      if (!user) return null;

      let picturePayload:
        | {
            id: number;
            file: string;
            fileName: string;
            fileExtension: string;
          }
        | undefined;

      // هندل کردن آرایه بودن فایل (چون FileUploadUI آرایه برمی‌گرداند)
      const rawFile = values.file;
      const file = Array.isArray(rawFile)
        ? rawFile[rawFile.length - 1]
        : rawFile;

      // بررسی تغییر نکردن عکس
      const isSameAsInitial =
        !!initialPicture &&
        !!file &&
        typeof file !== "string" &&
        file.base64 === initialPicture.base64;

      if (file && typeof file !== "string" && !isSameAsInitial) {
        const ext = file.path.split(".").pop()?.toLowerCase() || "png";

        // ساخت Payload دقیقاً مطابق ساختار درخواستی سرور
        picturePayload = {
          id: 0, // اگر نیاز به شناسه عکس قبلی است، از user.pictureId استفاده کنید
          file: file.base64, // اگر سرور با data-url کار می‌کند، `data:${file.type};base64,${file.base64}` را بگذارید
          fileName: file.name,
          fileExtension: ext,
        };
      }

      const rolesToSend = values.roles
        ? values.roles.map((r) => Number(r))
        : undefined;

      const { message } = await editUser(
        {
          id: user.userId,
          name: values.name,
          userName: values.userName ?? undefined,
          email: values.email,
          password: values.password ?? undefined,
          phoneNumber: values.phoneNumber ?? undefined,
          roles: rolesToSend,
          permissions: values.permissions,
          picture: picturePayload,
        },
        {
          signal,
        },
      );
      return message;
    },
    (message) => {
      if (message) toast.success(message);
      getUsersList({});
      handleClose();
    },
    (error) => console.error("ERROR_IN_EDITING_USER_FORM", error),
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
                inputLabel={<ICONS.Image />}
              />
            )}
          />
        </div>

        <div className="space-y-1!">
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

        <div className="!space-y-1 ">
          <FormField
            control={control}
            name="roles"
            errors={errors}
            renderField={(field) => (
              <AutocompleteMultipleUI
                disabled={isPending}
                label="نقش‌ها"
                selectOption={rolesOptions}
                value={(field.value ?? [])
                  .map((val) => rolesOptions.find((opt) => opt.value === val))
                  .filter(
                    (item): item is IAutoCompleteUIOptions<string, User> =>
                      item !== undefined,
                  )}
                onChange={(newValue) => {
                  const values = newValue.map((item) => item.value);
                  field.onChange(values);
                }}
              />
            )}
          />
        </div>

        <div className="!space-y-1 ">
          <FormField
            control={control}
            name="permissions"
            errors={errors}
            renderField={(field) => (
              <AutocompleteMultipleUI
                disabled={isPending}
                label="مجوزها"
                selectOption={permissionsOptions}
                value={(field.value ?? [])
                  .map((val) =>
                    permissionsOptions.find((opt) => opt.value === val),
                  )
                  .filter(
                    (
                      item,
                    ): item is IAutoCompleteUIOptions<string, Permission> =>
                      item !== undefined,
                  )}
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
                required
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
              <TextFieldUI {...field} disabled label="نام کاربری" />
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
