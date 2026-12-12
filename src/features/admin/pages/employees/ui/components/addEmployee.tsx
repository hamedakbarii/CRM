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
import {
  AutocompleteUI,
  IAutoCompleteUIOptions,
} from "@/shared/ui/autoCompleteUI";

import { useEmployeesCtx } from "../context/hooks";

import {
  JobPosition,
  JobPositionLabels,
} from "@/shared/constants/enums/jobPosition";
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

export const AddEmployee = ({ onClose }: AddEmployeeProps) => {
  const {
    control,
    formState: { errors },
    handleSubmit,
    reset,
  } = useForm<IForm>({
    defaultValues: {
      name: "",
      password: "",
      jobPosition: [],
      email: null,
      file: null,
      phoneNumber: null,
      userName: null,
    },
    resolver: zodResolver(AddEmployeeSchema),
  });

  const [roleOptions, setRoleOptions] = useState<
    IAutoCompleteUIOptions<string, number>[]
  >([]);
  const [selectedRole, setSelectedRole] = useState<
    IAutoCompleteUIOptions<string, number> | null
  >(null);

  const {
    handlers: { getEmployeesList },
  } = useEmployeesCtx();

  useEffect(() => {
    const controller = new AbortController();

    const loadRoleOptions = async () => {
      try {
        const { data } = await getUserRoleOptions({
          signal: controller.signal,
        });

        if (controller.signal.aborted) return;

        setRoleOptions(
          (data ?? []).map((option) => ({
            label: option.label,
            value: option.key,
          })),
        );
      } catch (error) {
        console.error("ERROR_IN_GETTING_USER_ROLES", error);
      }
    };

    void loadRoleOptions();

    return () => controller.abort();
  }, []);

  const handleClose = () => {
    reset();
    setSelectedRole(null);
    onClose();
  };

  const { isPending, onSubmit } = useAbortableCall(
    async (values: IForm, { signal }) => {
      let picture: string | undefined;
      let pictureName: string | undefined;
      let pictureExtension: string | undefined;
      const file = values.file;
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
          roles: selectedRole ? [selectedRole.value] : undefined,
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
        className="grid grid-cols-1 sm:grid-cols-2 gap-3"
      >
        <div className="space-y-1! w-full sm:col-span-2 mb-2">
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
          <AutocompleteUI
            label="نقش کاربر"
            fullWidth
            disabled={isPending}
            selectOption={roleOptions}
            value={selectedRole}
            onChange={setSelectedRole}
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
