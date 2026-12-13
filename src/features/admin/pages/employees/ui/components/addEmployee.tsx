import { z } from "zod";
import { AddEmployeeSchema } from "../../schemas";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";

import { useAbortableCall } from "@/shared/hooks/useAbortableCall";
import { numberCheck } from "@/shared/lib/helper/numberCheck";
import { createEmployee } from "../../services";

import toast from "@/shared/ui/toast";
import { DialogUI } from "@/shared/ui/dialogUI";
import { FormField } from "@/shared/ui/formField";
import { SubmitButtons } from "@/shared/ui/submitButtons";
import { TextFieldUI } from "@/shared/ui/textFieldUI";
import { PasswordFieldUI } from "@/shared/ui/passwordFieldUI";
import { FileUploadUI } from "@/shared/ui/fileUploadUI";
import { AutocompleteMultipleUI } from "@/shared/ui/autocompleteMultipleUI";

import { useEmployeesCtx } from "../context/hooks";

import {
  JobPosition,
  JobPositionLabels,
} from "@/shared/constants/enums/jobPosition";
import { ICONS } from "@/shared/constants/icons";
import { ICustomFile } from "@/shared/constants/types";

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

  const {
    handlers: { getEmployeesList },
  } = useEmployeesCtx();

  const handleClose = () => {
    reset();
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

      const { data } = await createEmployee(
        {
          position: values.jobPosition.map((o) => o.value),
          name: values.name,
          email: values.email ?? "",
          password: values.password,
          phoneNumber: values.phoneNumber ?? null,
          userName: values.userName ?? null,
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

      return data;
    },
    (data) => {
      if (data) toast.success(data);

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
        className="grid grid-cols-1 sm:grid-cols-2 gap-x-3 gap-y-4"
      >
        <div className="flex justify-center sm:col-span-2">
          <FormField
            control={control}
            name="file"
            errors={errors}
            renderField={(field) => (
              <FileUploadUI
                value={field.value}
                onChange={(files: ICustomFile[]) =>
                  field.onChange(files?.[0] ?? null)
                }
                disabled={isPending}
                className="size-36 min-h-fit rounded-full"
                imageClassName="size-[118px]"
                inputLabel={<ICONS.Image />}
              />
            )}
          />
        </div>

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

        <FormField
          control={control}
          name="name"
          errors={errors}
          renderField={(field) => (
            <TextFieldUI {...field} disabled={isPending} label="نام" required />
          )}
        />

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

        <div className="flex items-center justify-center gap-2 sm:col-span-2">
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
