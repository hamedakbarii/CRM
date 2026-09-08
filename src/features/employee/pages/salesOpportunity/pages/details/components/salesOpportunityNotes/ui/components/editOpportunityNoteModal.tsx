import { useAbortableCall } from "@/shared/hooks/useAbortableCall";
import fileHelper from "@/shared/lib/helper/fileHelper";
import { IAutoCompleteUIOptions } from "@/shared/ui/autoCompleteUI";
import { DialogUI } from "@/shared/ui/dialogUI";
import { FormField } from "@/shared/ui/formField";
import { SubmitButtons } from "@/shared/ui/submitButtons";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import toast from "react-hot-toast";
import { useSalesOpportunityNotesCtx } from "../context/hooks";
import { getOpportunityNoteById, updateOpportunityNote } from "../../services";
import { FilePreview } from "@/shared/ui/filePreview";
import { cn } from "@/shared/lib";
// import MentionEditor from "@/features/employee/pages/SalesProspect/pages/details/components/salesProspectNotes/ui/components/mentionEditor";
import EditMentionEditor from "@/features/employee/pages/SalesProspect/pages/details/components/salesProspectNotes/ui/components/editMentionEditor";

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

export default function EditOpportunityNoteModal({
  salesOpportunityId,
}: {
  salesOpportunityId: number;
}) {
  const {
    states: { selectedNote },
    actions: { setEdit },
    handlers: { getOpportunityNotesList },
  } = useSalesOpportunityNotesCtx();

  const [isLoading, setIsLoading] = useState(true);

  const {
    control,
    formState: { errors },
    handleSubmit,
    reset,
  } = useForm<IForm>({
    defaultValues: { htmlContent: "", files: [] },
  });

  const noteId = selectedNote?.salesOpportunityNoteId ?? selectedNote?.id;

  useEffect(() => {
    if (!noteId || !salesOpportunityId) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setIsLoading(false);
      return;
    }

    let isMounted = true;

    getOpportunityNoteById(noteId)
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
  }, [noteId, reset, salesOpportunityId]);

  const handleClose = () => {
    reset();
    setEdit(false);
    setIsLoading(true);
  };

  const { isPending, onSubmit } = useAbortableCall(
    async (values: IForm, { signal }) => {
      if (!noteId || !salesOpportunityId || !values.employee) return;

      const response = await updateOpportunityNote(
        noteId,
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
      getOpportunityNotesList(salesOpportunityId);
      handleClose();
    },
    (error) => console.error("ERROR_IN_ADDING_CUSTOMER_FORM", error),
  );

  return (
    <DialogUI
      open
      title="ویرایش یادداشت فرصت"
      onClose={handleClose}
      contentClassName="!pb-12 !pt-4"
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
                    disabled={isPending || isLoading}
                  />
                  <label
                    className={cn(
                      "cursor-pointer inline-flex items-center rounded-md text-xs font-semibold text-gray-50 py-2 px-3 bg-gray-600 hover:bg-gray-600/60 transition-colors duration-300",
                      (isPending || isLoading) &&
                        "opacity-50 cursor-not-allowed",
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

        {/* text */}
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
