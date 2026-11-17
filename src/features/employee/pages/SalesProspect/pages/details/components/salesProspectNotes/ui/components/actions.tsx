import { ICONS } from "@/shared/constants/icons";
import { cn } from "@/shared/lib";
import { ButtonUI } from "@/shared/ui/buttonUI";
import { TooltipUI } from "@/shared/ui/tooltipUI";
import { FormField } from "@/shared/ui/formField";
import { useForm } from "react-hook-form";
import fileHelper from "@/shared/lib/helper/fileHelper";
import { useAppSelector } from "@/app/store/hooks/useAppSelector";
import toast from "react-hot-toast";
import { useAbortableCall } from "@/shared/hooks/useAbortableCall";
import { useSalesProspectNotesCtx } from "../context/hooks";
import { createProspectNote } from "../../services";
import { useParams } from "react-router-dom";
import { FilePreview } from "@/shared/ui/filePreview";
import MentionEditor from "./mentionEditor";
import { getEmployeeSelectList } from "@/shared/services";
import { useEffect, useState } from "react";

export default function Actions() {
  const {
    states: { replyTo },
    actions: { setNotesVersion, setReplyTo },
  } = useSalesProspectNotesCtx();

  const { userInfo } = useAppSelector((s) => s.user);
  const [isFocused, setIsFocused] = useState(false);
  const [shouldFocusEditor, setShouldFocusEditor] = useState(false);

  const params = useParams();
  const id = Number(params.salesProspectId);

  const {
    control,
    formState: { errors },
    handleSubmit,
    reset,
    watch,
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

  useEffect(() => {
    if (!replyTo) return;

    let isMounted = true;
    const employeeId = replyTo.employeeId ?? replyTo.employee?.employeeId;
    const employeeName = replyTo.employeeFullName ?? replyTo.employeeName;

    const setReplyContent = (mentionUserId: number) => {
      if (!isMounted || !employeeName) return;

      reset({
        employee: userInfo
          ? {
              label: userInfo.name ?? "کارمند",
              value: userInfo.employeeId ?? 1,
            }
          : { label: "کارمند", value: 1 },
        content: `<p><span class="mention" data-id="${mentionUserId}" contenteditable="false">@${employeeName}</span>&nbsp;</p>`,
        files: null,
      });
      setShouldFocusEditor(true);
      window.setTimeout(() => setShouldFocusEditor(false), 0);
    };

    const prepareReply = async () => {
      const directUserId =
        replyTo.userId ?? replyTo.employeeUserId ?? replyTo.employee?.userId;

      if (directUserId) {
        setReplyContent(Number(directUserId));
        return;
      }

      if (!employeeId || !employeeName) return;

      const response = await getEmployeeSelectList({
        Q: employeeName,
        PageNumber: 1,
        PageSize: 20,
      });
      const employee = response.data?.list?.find(
        (item) => Number(item.employeeId) === Number(employeeId),
      );

      if (employee?.userId) setReplyContent(Number(employee.userId));
    };

    void prepareReply().finally(() => {
      if (isMounted) setReplyTo(null);
    });

    return () => {
      isMounted = false;
    };
  }, [replyTo, reset, setReplyTo, userInfo]);

  const htmlContent = watch("htmlContent");
  const files = watch("files");

  const { isPending, onSubmit } = useAbortableCall(
    async (values: any) => {
      const payload = {
        employeeId: values.employee.value,
        htmlContent: values.content,
        files: values.files
          ? values.files.map((f) => ({
              file: f.file,
              fileExtension: f.fileExtension,
              fileName: f.fileName,
            }))
          : undefined,
      };

      const { message } = await createProspectNote(id, payload);

      return message;
    },
    (message) => {
      if (message) {
        toast.success(message);
      } else {
        toast.success("یادداشت با موفقیت ثبت شد");
      }

      setNotesVersion((version) => version + 1);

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

  const hasContent =
    (htmlContent && htmlContent !== "<p></p>" && htmlContent.trim() !== "") ||
    (files && files.length > 0);

  const shouldShowSubmit = isFocused || hasContent;

  const actionButtons = [
    {
      icon: <ICONS.Add className={cn("size-5", "text-green-600")} />,
      onClick: handleFormSubmit,
      label: "افزودن یادداشت",
      disabled: isPending,
    },
  ];

  return (
    <div className="flex items-center gap-2 w-full">
      <form
        onSubmit={handleFormSubmit}
        onFocusCapture={() => setIsFocused(true)}
        onBlurCapture={() => setIsFocused(false)}
        className="w-full flex flex-col justify-center items-center gap-2"
      >
        <div className="flex flex-col gap-2 w-full px-2">
          {/* note input */}
          <div className="w-full">
            <FormField
              control={control}
              name="content"
              errors={errors}
              renderField={(field) => (
                <MentionEditor
                  value={field.value}
                  onChange={field.onChange}
                  disabled={isPending}
                  autoFocus={shouldFocusEditor}
                />
              )}
            />
          </div>

          {/* attach */}
          <div className="flex items-center gap-2">
            <FormField
              control={control}
              name="files"
              errors={errors}
              renderField={(field) => (
                <div className="flex flex-wrap items-center gap-2 min-w-0 max-h-24 overflow-y-auto overflow-x-hidden">
                  {field.value?.map((file) => {
                    const isServerFile = file.file?.startsWith("/");

                    return (
                      <FilePreview
                        key={file.id}
                        file={file}
                        isServerFile={isServerFile}
                        onRemove={() => {
                          if (!field.value) return;

                          const newFiles = [...field.value].filter(
                            (f) => f.id !== file.id,
                          );

                          if (newFiles.length === 0)
                            return field.onChange(null);
                          field.onChange(newFiles);
                        }}
                      />
                    );
                  })}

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

        <div
          className={cn(
            "flex items-center gap-2 transition-all duration-300 ease-out",
            shouldShowSubmit
              ? "opacity-100 translate-y-0 max-h-20"
              : "opacity-0 -translate-y-2 max-h-0 overflow-hidden pointer-events-none",
          )}
        >
          {actionButtons.map((a) => (
            <TooltipUI key={a.label} title={a.label} placement="bottom">
              <ButtonUI
                type={a.label === "افزودن" ? "submit" : "button"}
                onClick={a.onClick}
                className={cn(
                  "bg-gray-700!",
                  a.disabled && "cursor-not-allowed",
                )}
                disabled={a.disabled}
              >
                {isPending && a.label === "افزودن" ? (
                  <div className="w-5 h-5 border-2 border-green-600 border-t-transparent rounded-full animate-spin" />
                ) : (
                  "ثبت"
                )}
              </ButtonUI>
            </TooltipUI>
          ))}
        </div>
      </form>
    </div>
  );
}
  