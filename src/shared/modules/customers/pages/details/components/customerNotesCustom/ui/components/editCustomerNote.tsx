import { useEffect, useState } from "react";
import { z } from "zod";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useAbortableCall } from "@/shared/hooks/useAbortableCall";

import fileHelper from "@/shared/lib/helper/fileHelper";
import toast from "@/shared/ui/toast";
import { DialogUI } from "@/shared/ui/dialogUI";
import { FormField } from "@/shared/ui/formField";
import { SubmitButtons } from "@/shared/ui/submitButtons";
import { useCustomerNotesCtx } from "../context/hooks";
import { AddCustomerNoteSchema } from "@/shared/modules/customerNotes/schema";
import { getCustomerNoteById, updateNote } from "../../services";
import { FilePreview } from "@/shared/ui/filePreview";
import { cn } from "@/shared/lib";
// import MentionEditor from "@/features/employee/pages/SalesProspect/pages/details/components/salesProspectNotes/ui/components/mentionEditor";
import EditMentionEditor from "@/features/employee/pages/SalesProspect/pages/details/components/salesProspectNotes/ui/components/editMentionEditor";

const EditCustomerNoteSchema = AddCustomerNoteSchema.omit({
  customer: true,
  employee: true,
});

interface EditCustomerNoteProps {
  onClose: () => void;
}

type IForm = z.infer<typeof EditCustomerNoteSchema>;

export const EditCustomerNote = ({ onClose }: EditCustomerNoteProps) => {
  const {
    states: { selectedCustomerNote },
    handlers: { getCustomerNotesList },
  } = useCustomerNotesCtx();

  const [data, setData] = useState<any>();

  const getSelectedNoteId = () =>
    selectedCustomerNote?.customerNoteId ?? selectedCustomerNote?.id;

  const fetchData = async () => {
    const noteId = getSelectedNoteId();
    if (!noteId) return;

    try {
      const response = await getCustomerNoteById(noteId);
      setData(response?.data);
    } catch (err) {
      console.log(err);
    }
  };

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    fetchData();
  }, [selectedCustomerNote?.customerNoteId, selectedCustomerNote?.id]);

  const {
    control,
    formState: { errors },
    handleSubmit,
    reset,
  } = useForm<IForm>({
    defaultValues: {
      content: "",
      files: [],
    },
    resolver: zodResolver(EditCustomerNoteSchema),
  });

  useEffect(() => {
    if (!data) return;

    reset({
      content: data.content ?? "",
      files:
        data.files?.map((file: any, index: number) => ({
          id: index,
          file: file.file,
          fileName: file.fileName,
          fileExtension: file.file
            ? file.file.substring(file.file.lastIndexOf("."))
            : "",
        })) ?? [],
    });
  }, [data, reset]);

  const handleClose = () => {
    reset();
    onClose();
  };

  const { isPending, onSubmit } = useAbortableCall(
    async (values: IForm) => {
      const noteId = getSelectedNoteId();

      if (!noteId) return;

      const filesToSend = values.files?.length
        ? values.files
            .filter((f) => f.file)
            .map((f) => ({
              file: f.file,
              fileExtension: f.fileExtension,
              fileName: f.fileName,
            }))
        : undefined;

      const { data } = await updateNote(noteId, {
        htmlContent: values.content,
        files: filesToSend,
      });

      return data;
    },
    (data) => {
      if (data) toast.success(data);
      getCustomerNotesList({});
      handleClose();
    },
    (error) => console.error("ERROR_IN_ADDING_CUSTOMER_FORM", error),
  );

  return (
    <DialogUI
      open
      title={`ویرایش یادداشت مشتری`}
      onClose={handleClose}
      contentClassName="!pb-12 !pt-4 !max-h-[30vh] !overflow-auto"
      maxWidth="md"
    >
      <form
        onSubmit={handleSubmit(onSubmit, (errors) => {
          console.error("FORM_ERRORS", errors);
        })}
        className="grid grid-cols-1 sm:grid-cols-2 gap-3"
      >
        {/* Attachments */}
        <div className="flex items-center gap-2">
          <FormField
            control={control}
            name="files"
            errors={errors}
            renderField={(field) => (
              <div className="flex flex-wrap items-center gap-2 min-w-0 max-h-24 overflow-y-auto overflow-x-hidden">
                {field.value?.map((file, index) => {
                  const isServerFile = file.file?.startsWith("/");
                  const previewFile = { ...file, id: file.id ?? index };

                  return (
                    <FilePreview
                      key={previewFile.id}
                      file={previewFile}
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
                    disabled={isPending}
                  />
                  <label
                    className={cn(
                      "cursor-pointer inline-flex items-center rounded-md text-xs font-semibold text-gray-50 py-2 px-3 bg-gray-600 hover:bg-gray-600/60 transition-colors duration-300",
                      isPending && "opacity-50 cursor-not-allowed",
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

        {/* Content */}
        <div className="!space-y-1 sm:col-span-2">
          <FormField
            control={control}
            name="content"
            errors={errors}
            renderField={(field) => (
              <EditMentionEditor
                value={field.value}
                onChange={field.onChange}
                disabled={isPending}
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
