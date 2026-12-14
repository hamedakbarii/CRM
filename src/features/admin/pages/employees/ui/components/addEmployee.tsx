import { useEffect, useState } from "react";
import { z } from "zod";
import { AddEmployeeSchema } from "../../schemas";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";

import { useAbortableCall } from "@/shared/hooks/useAbortableCall";
import { numberCheck } from "@/shared/lib/helper/numberCheck";
import { createEmployee, getUserRoleOptions } from "../../services";

import toast from "@/shared/ui/toast";
import { DialogUI } from "@/shared/ui/dialogUI";
import { FormField } from "@/shared/ui/formField";
import { SubmitButtons } from "@/shared/ui/submitButtons";
import { TextFieldUI } from "@/shared/ui/textFieldUI";
import { PasswordFieldUI } from "@/shared/ui/passwordFieldUI";
import { FileUploadUI } from "@/shared/ui/fileUploadUI";
import { AutocompleteMultipleUI } from "@/shared/ui/autocompleteMultipleUI";
import { IAutoCompleteUIOptions } from "@/shared/ui/autoCompleteUI";

import { useEmployeesCtx } from "../context/hooks";

import {
  JobPosition,
  JobPositionLabels,
} from "@/shared/constants/enums/jobPosition";
import {
  Permission,
  PermissionLabelFa,
} from "@/shared/constants/enums/permission";
import { ICONS } from "@/shared/constants/icons";

interface AddEmployeeProps {
  onClose: () => void;
}

type IForm = z.infer<typeof AddEmployeeSchema>;

const positionOptions = Object.entries(JobPosition)
  .filter(([, v]) => typeof v === "number")
  .map(([, v]) => ({
    label: JobPositionLabels[v as JobPosition],
    value: v as JobPosition,
  }));

const permissionOptions: IAutoCompleteUIOptions<string, Permission>[] =
  Object.entries(PermissionLabelFa)
    .filter(([key]) => !isNaN(Number(key)))
    .map(([key, label]) => ({
      label,
      value: Number(key) as Permission,
    }));

export const AddEmployee = ({ onClose }: AddEmployeeProps) => {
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
      jobPosition: [],
      roles: [],
      permission: [],
    },
    resolver: zodResolver(AddEmployeeSchema),
  });

  const [roleOptions, setRoleOptions] = useState<
    IAutoCompleteUIOptions<string, number>[]
  >([]);

  const {
    handlers: { getEmployeesList },
  } = useEmployeesCtx();

  const { onSubmit: loadRoleOptions } = useAbortableCall(
    async (_: void, { signal }) => {
      const { data } = await getUserRoleOptions({ signal });

      return (data ?? []).map((option) => ({
        label: option.label,
        value: option.key,
      }));
    },
    (options) => {
      if (options) setRoleOptions(options);
    },
    (error) => console.error("ERROR_IN_GETTING_USER_ROLES", error),
  );

  useEffect(() => {
    loadRoleOptions();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleClose = () => {
    reset();
    onClose();
  };

  const { isPending, onSubmit } = useAbortableCall(
    async (values: IForm, { signal }) => {
      let picture: string | undefined;
      let pictureName: string | undefined;
      let pictureExtension: string | undefined;
      const rawFile = values.file;
      const file = Array.isArray(rawFile)
        ? rawFile[rawFile.length - 1]
        : rawFile;

      if (file && typeof file !== "string") {
        picture = file.base64;
        pictureName = file.name;
        pictureExtension = (
          file.path.split(".").pop() || "png"
        ).toLocaleLowerCase();
      }

      const { message } = await createEmployee(
        {
          name: values.name,
          password: values.password,
          position: values.jobPosition.map((o) => o.value),
          email: values.email ?? "",
          phoneNumber: values.phoneNumber ?? null,
          userName: values.userName ?? null,
          roles: values.roles ?? [],
          permission: values.permission ?? [],
          permissions: [],
          contentPermissions: [],
          picture:
            picture && pictureExtension
              ? {
                  id: 0,
                  file: picture,
                  fileName: pictureName || `picture.${pictureExtension}`,
                  fileExtension: pictureExtension,
                }
              : undefined,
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
    (error) => console.error("ERROR_IN_CREATING_EMPLOYEE", error),
  );

  return (
    <DialogUI
      open
      title="افزودن کارمند"
      onClose={handleClose}
      contentClassName="!pb-16 !pt-4"
      maxWidth="md"
    >
      <form
        onSubmit={handleSubmit(onSubmit)}
        className="grid grid-cols-1 items-start gap-3 sm:grid-cols-2"
      >
        {/* تصویر پروفایل */}
        <div className="mb-2 flex w-full justify-center sm:col-span-2">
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

        {/* نام */}
        <div className="!space-y-1">
          <FormField
            control={control}
            name="name"
            errors={errors}
            renderField={(field) => (
              <TextFieldUI
                {...field}
                disabled={isPending}
                placeholder="مثال: علی رضایی"
                label="نام و نام خانوادگی"
                slotProps={{ htmlInput: { autoComplete: "off" } }}
                required
              />
            )}
          />
        </div>

        {/* نقش */}
        <div className="!space-y-1">
          <FormField
            control={control}
            name="jobPosition"
            errors={errors}
            renderField={(field) => (
              <AutocompleteMultipleUI
                {...field}
                value={field.value ?? []}
                disabled={isPending}
                selectOption={positionOptions}
                label="نقش"
                limitTags={1}
                required
              />
            )}
          />
        </div>

        {/* نقش کاربری */}
        <div className="!space-y-1">
          <FormField
            control={control}
            name="roles"
            errors={errors}
            renderField={(field) => (
              <AutocompleteMultipleUI
                disabled={isPending}
                label="نقش کاربری"
                selectOption={roleOptions}
                value={(field.value ?? [])
                  .map((val) =>
                    roleOptions.find((option) => option.value === val),
                  )
                  .filter(
                    (
                      option,
                    ): option is IAutoCompleteUIOptions<string, number> =>
                      option !== undefined,
                  )}
                onChange={(newValue) => {
                  field.onChange(newValue.map((option) => option.value));
                }}
              />
            )}
          />
        </div>

        {/* دسترسی تسک‌ها */}
        <div className="!space-y-1">
          <FormField
            control={control}
            name="permission"
            errors={errors}
            renderField={(field) => (
              <AutocompleteMultipleUI
                disabled={isPending}
                label="دسترسی تسک‌ها"
                selectOption={permissionOptions}
                value={(field.value ?? [])
                  .map((val) =>
                    permissionOptions.find((option) => option.value === val),
                  )
                  .filter(
                    (
                      option,
                    ): option is IAutoCompleteUIOptions<string, Permission> =>
                      option !== undefined,
                  )}
                onChange={(newValue) => {
                  field.onChange(newValue.map((option) => option.value));
                }}
              />
            )}
          />
        </div>

        {/* نام کاربری */}
        <div className="!space-y-1">
          <FormField
            control={control}
            name="userName"
            errors={errors}
            renderField={(field) => (
              <TextFieldUI
                {...field}
                disabled={isPending}
                label="نام کاربری"
                slotProps={{ htmlInput: { autoComplete: "off" } }}
              />
            )}
          />
        </div>

        {/* رمز عبور */}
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

        {/* ایمیل */}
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
                slotProps={{ htmlInput: { autoComplete: "off" } }}
              />
            )}
          />
        </div>

        {/* شماره همراه */}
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
                    autoComplete: "off",
                  },
                }}
              />
            )}
          />
        </div>

        <div className="absolute bottom-0 right-1/2 flex translate-x-1/2 items-center justify-center gap-2 sm:col-span-2">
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
