import { useAbortableCall } from "@/shared/hooks/useAbortableCall";
import fileHelper from "@/shared/lib/helper/fileHelper";
import { IAutoCompleteUIOptions } from "@/shared/ui/autoCompleteUI";
import { DialogUI } from "@/shared/ui/dialogUI";
import { FormField } from "@/shared/ui/formField";
import { SubmitButtons } from "@/shared/ui/submitButtons";
import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { useForm } from "react-hook-form";
import toast from "react-hot-toast";
import { useSalesProspectNotesCtx } from "../context/hooks";
import { getProspectNoteById, updateProspectNote } from "../../services";
import { cn } from "@/shared/lib";
import { FilePreview } from "@/shared/ui/filePreview";
// import MentionEditor from "./mentionEditor";
import EditMentionEditor from "./editMentionEditor";

type IForm = {
  employee?: IAutoCompleteUIOptions<string, number>;
  htmlContent: string;
  files: Array<{
    id: number;
    file?: string;
    fileName: string;
    fileExtension?: string;
  }>;
};

export default function EditProspectNote() {
  const {
    states: { selectedNote },
    actions: { setActions, setNotesVersion },
  } = useSalesProspectNotesCtx();

  const { salesProspectId } = useParams<{ salesProspectId: string }>();
  const prospectId = Number(salesProspectId);
  const [isLoading, setIsLoading] = useState(true);

  const {
    control,
    formState: { errors },
    handleSubmit,
    reset,
  } = useForm<IForm>({
    defaultValues: { htmlContent: "", files: [] },
  });

  useEffect(() => {
    if (!selectedNote?.id || !prospectId) return;

    let isMounted = true;

    getProspectNoteById(selectedNote.id)
      .then((response) => {
        if (!isMounted) return;
        const note = response?.data ?? response;
        reset({
          employee: note?.employeeId
            ? { label: note.employeeFullName, value: note.employeeId }
            : undefined,
          htmlContent:
            note?.htmlContent ?? note?.content ?? note?.message ?? "",
          files:
            note?.files?.map((file: any, index: number) => ({
              id: file.id ?? index,
              file: file.file,
              fileName: file.fileName ?? "پیوست",
              fileExtension: file.fileExtension,
            })) ?? [],
        });
      })
      .catch(() => {
        if (isMounted) toast.error("دریافت اطلاعات یادداشت با خطا مواجه شد");
      })
      .finally(() => {
        if (isMounted) setIsLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, [prospectId, reset, selectedNote?.id]);

  const handleClose = () => {
    reset();
    setActions((prev) => ({ ...prev, edit: false }));
  };

  const { isPending, onSubmit } = useAbortableCall(
    async (values: IForm, { signal }) => {
      if (!selectedNote?.id || !prospectId || !values.employee) return;

      const response = await updateProspectNote(
        selectedNote.id,
        {
          employeeId: values.employee.value,
          htmlContent: values.htmlContent,
          files: values.files?.map(({ file, fileExtension, fileName }) => ({
            file,
            fileExtension,
            fileName,
          })),
        },
        { signal },
      );

      return response?.message;
    },
    (message) => {
      toast.success(message || "یادداشت با موفقیت ویرایش شد");
      setNotesVersion((version) => version + 1);
      handleClose();
    },
    (error) => console.error("ERROR_IN_ADDING_CUSTOMER_FORM", error),
  );

  return (
    <DialogUI
      open
      title="ویرایش یادداشت سرنخ"
      onClose={handleClose}
      contentClassName="!pb-12 !pt-4 !max-h-[30vh] !overflow-auto"
      maxWidth="md"
    >
      <form
        onSubmit={handleSubmit(onSubmit)}
        className="grid grid-cols-1 sm:grid-cols-2 gap-3"
      >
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
                      isServerFile={isServerFile as any}
                      onRemove={() => {
                        if (!field.value) return;

                        const newFiles = [...field.value].filter(
                          (f) => f.id !== file.id,
                        );

                        if (newFiles.length === 0) return field.onChange(null);
                        field.onChange(newFiles);
                      }}
                    />
                  );
                })}

                <div>
                  <input
                    type="file"
                    name="edit-prospect-note-file-input"
                    id="edit-prospect-note-file-input"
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
                    disabled={isPending || isLoading}
                  />
                  <label
                    className={cn(
                      "cursor-pointer inline-flex items-center rounded-md text-xs font-semibold text-gray-50 py-2 px-3 bg-gray-600 hover:bg-gray-600/60 transition-colors duration-300",
                      (isPending || isLoading) &&
                        "opacity-50 cursor-not-allowed",
                    )}
                    htmlFor="edit-prospect-note-file-input"
                  >
                    <span>انتخاب فایل</span>
                  </label>
                </div>
              </div>
            )}
          />
        </div>

        <div className="space-y-1! sm:col-span-2">
          <FormField
            control={control}
            name="htmlContent"
            errors={errors}
            renderField={(field) => (
              <EditMentionEditor
                value={field.value}
                onChange={field.onChange}
                disabled={isPending || isLoading}
              />
            )}
          />
        </div>
        <div className="absolute right-1/2 translate-x-1/2 bottom-0 flex items-center justify-center gap-2 sm:col-span-2">
          <SubmitButtons
            loading={isPending || isLoading}
            disabled={isPending || isLoading}
            cancelLabel="لغو"
            onCancel={handleClose}
          />
        </div>
      </form>
    </DialogUI>
  );
}
