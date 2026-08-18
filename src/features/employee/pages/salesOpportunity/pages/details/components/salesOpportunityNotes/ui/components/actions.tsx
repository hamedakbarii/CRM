import { cn } from "@/shared/lib";

import { ButtonUI } from "@/shared/ui/buttonUI";
import { TooltipUI } from "@/shared/ui/tooltipUI";

import { ICONS } from "@/shared/constants/icons";
import { useForm } from "react-hook-form";
import { useAppSelector } from "@/app/store/hooks/useAppSelector";
import { useAbortableCall } from "@/shared/hooks/useAbortableCall";
import toast from "react-hot-toast";
import { createOpportunityNote } from "../../services";
import fileHelper from "@/shared/lib/helper/fileHelper";
import { PopoverCol } from "@/shared/ui/popoverCol";
import { FormField } from "@/shared/ui/formField";
import { TextAreaUI } from "@/shared/ui/textAreaUI";
import { MAX_CONTENT_LENGTH } from "@/shared/modules/customerActivities/schema";
import { useSalesOpportunityNotesCtx } from "../context/hooks";
import { useEffect } from "react";
// import AddNotesModal from "./addNotesModal";

export const Actions = (data: any) => {
  const {
    handlers: { getOpportunityNotesList },
  } = useSalesOpportunityNotesCtx();

  const { userInfo } = useAppSelector((s) => s.user);

  const {
    control,
    formState: { errors },
    handleSubmit,
    reset,
  } = useForm<any>({
    defaultValues: {
      employee: userInfo
        ? {
            label: userInfo.name ?? "کارمند",
            value: userInfo.employeeId ?? 1,
          }
        : {
            label: "کارمند",
            value: 1,
          },
      content: "",
      files: null,
    },
  });

  const { isPending, onSubmit } = useAbortableCall(
    async (values: any) => {
      const payload = {
        employeeId: values.employee.value,
        // customerId: values.customer.value,
        content: values.content,
        files: values.files
          ? values.files.map((f) => ({
              file: f.file,
              fileExtension: f.fileExtension,
              fileName: f.fileName,
            }))
          : undefined,
      };

      const { message } = await createOpportunityNote(data?.data?.data?.id, {
        payload,
      });

      return message;
    },
    (message) => {
      if (message) {
        toast.success(message);
      } else {
        toast.success("یادداشت با موفقیت ثبت شد");
      }

      getOpportunityNotesList(data.id);

      reset({
        employee: userInfo
          ? {
              label: userInfo.name ?? "کارمند",
              value: userInfo.employeeId ?? 1,
            }
          : {
              label: "کارمند",
              value: 1,
            },
        content: "",
        files: null,
      });
    },
    (error) => {
      console.error("ERROR_IN_ADDING_CUSTOMER_NOTE", error);
    },
  );

  const handleFormSubmit = handleSubmit(onSubmit);

  const actionButtons = [
    {
      label: "افزودن",
      icon: (
        <ICONS.Add className={cn("size-5", !isPending && "text-green-600")} />
      ),
      onClick: handleFormSubmit,
      disabled: isPending,
    },
  ];

  useEffect(() => {
    console.log("--data:x ", data?.data?.data?.id);
  }, [data]);

  return (
    <div className="flex items-center gap-2 w-full">
      <form
        onSubmit={handleFormSubmit}
        className="w-full flex flex-col justify-center items-center gap-2"
      >
        <div className="flex items-center justify-center gap-2 w-full">
          <div className="w-[90%]">
            <FormField
              control={control}
              name="content"
              errors={errors}
              renderField={(field) => (
                <TextAreaUI
                  {...field}
                  disabled={isPending}
                  fullWidth
                  multiline
                  minRows={1}
                  maxContextLength={MAX_CONTENT_LENGTH}
                  label="یادداشت جدید..."
                  placeholder="متن یادداشت را وارد کنید..."
                />
              )}
            />
          </div>

          <div className="flex items-center gap-2">
            <p className="font-semibold">پیوست:</p>
            <FormField
              control={control}
              name="files"
              errors={errors}
              renderField={(field) => (
                <div className="flex flex-wrap items-center gap-2">
                  {field.value?.map((file) => (
                    <div
                      key={file.id}
                      className="p-2 bg-gray-500 text-gray-100 text-xs rounded-sm flex flex-wrap items-center gap-2"
                    >
                      <PopoverCol
                        title={file.fileName}
                        className="w-fit"
                        maxLengthValue={30}
                      />
                      <button
                        type="button"
                        onClick={() => {
                          if (!field.value) return;

                          const newFiles = [...field.value].filter(
                            (f) => f.id !== file.id,
                          );

                          if (newFiles.length === 0)
                            return field.onChange(null);
                          field.onChange(newFiles);
                        }}
                        className="hover:text-rose-400 cursor-pointer"
                        disabled={isPending}
                      >
                        <ICONS.Close className="size-4" />
                      </button>
                    </div>
                  ))}
                  <div>
                    <input
                      type="file"
                      name="file-input"
                      id="file-input"
                      className="w-[0.1px] h-[0.1px] opacity-0 overflow-hidden absolute z-[-1]"
                      onChange={async (e) => {
                        const acceptedFile = e.target.files?.[0];
                        if (!acceptedFile) return;

                        const base64 = (
                          (await fileHelper().toBase64(acceptedFile)) as string
                        )
                          .replace("data:image/jpeg;base64,", "")
                          .replace("data:image/png;base64,", "")
                          .replace("data:application/pdf;base64,", "");

                        const result: any = {
                          name: acceptedFile.name,
                          type: acceptedFile.type,
                          base64,
                          path: acceptedFile.name,
                        };

                        const lastItem = field.value
                          ? field.value.at(-1)
                          : undefined;

                        const fileArray = field.value ? [...field.value] : [];
                        const newFile = {
                          id: lastItem ? (lastItem.id ?? 1000) + 1 : 1,
                          fileName: result.name,
                          file: result.base64,
                          fileExtension: `.${(
                            result.path.split(".").pop() || "png"
                          ).toLocaleLowerCase()}`,
                        };
                        fileArray.push(newFile);
                        field.onChange(fileArray);

                        e.target.value = "";
                      }}
                      disabled={isPending}
                    />
                    <label
                      className={cn(
                        "cursor-pointer inline-flex items-center rounded-md text-xs font-semibold text-gray-50 py-2 px-3 bg-gray-600 hover:bg-gray-600/60 transition-colors duration-300",
                        isPending && "opacity-50 cursor-not-allowed",
                      )}
                      htmlFor="file-input"
                    >
                      <span>انتخاب فایل</span>
                    </label>
                  </div>
                </div>
              )}
            />
          </div>
        </div>

        <div className="flex items-center gap-2">
          {actionButtons.map((a) => (
            <TooltipUI key={a.label} title={a.label} placement="bottom">
              <ButtonUI
                type={a.label === "افزودن" ? "submit" : "button"}
                onClick={a.onClick}
                className={cn(
                  "min-w-fit! p-1.5! bg-transparent! disabled:bg-gray-300/50! opacity-60 hover:opacity-100 border! border-gray-300! shadow-sm!",
                  a.disabled && "cursor-not-allowed",
                )}
                disabled={a.disabled}
              >
                {isPending && a.label === "افزودن" ? (
                  <div className="w-5 h-5 border-2 border-green-600 border-t-transparent rounded-full animate-spin" />
                ) : (
                  a.icon
                )}
              </ButtonUI>
            </TooltipUI>
          ))}
        </div>
      </form>
    </div>
  );
};
