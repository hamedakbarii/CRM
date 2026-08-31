import { useEffect, useState } from "react";
import { z } from "zod";
import { useForm, useFieldArray } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useAbortableCall } from "@/shared/hooks/useAbortableCall";

import fileHelper from "@/shared/lib/helper/fileHelper";
import toast from "@/shared/ui/toast";
import { DialogUI } from "@/shared/ui/dialogUI";
import { FormField } from "@/shared/ui/formField";
import { TextAreaUI } from "@/shared/ui/textAreaUI";
import { SubmitButtons } from "@/shared/ui/submitButtons";
import { PopoverCol } from "@/shared/ui/popoverCol";
import { useCustomerNotesCtx } from "../context/hooks";
import {
  AddCustomerNoteSchema,
  MAX_CONTENT_LENGTH,
} from "@/shared/modules/customerNotes/schema";
import { ICONS } from "@/shared/constants/icons";
import { getCustomerNoteById, updateNote } from "../../services";

const EditCustomerNoteSchema = AddCustomerNoteSchema.omit({
  customer: true,
  employee: true,
});

interface EditCustomerNoteProps {
  onClose: () => void;
}

const BASE_URL =
  import.meta.env.VITE_REACT_APP_API_BASE_URL?.replace(/\/api\/?$/, "") ?? "";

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

  const { fields, append, remove } = useFieldArray({
    control,
    name: "files",
  });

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
        content: values.content,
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
      contentClassName="!pb-12 !pt-4"
      maxWidth="md"
    >
      <form
        onSubmit={handleSubmit(onSubmit, (errors) => {
          console.error("FORM_ERRORS", errors);
        })}
        className="grid grid-cols-1 sm:grid-cols-2 gap-3"
      >
        <div className="space-y-1 flex items-center gap-2 sm:col-span-2">
          {/* <p className="font-semibold">پیوست:</p> */}
          <FormField
            control={control}
            name="files"
            errors={errors}
            renderField={() => (
              <div className="flex flex-wrap items-center gap-2">
                {fields.map((file, index) => (
                  <div
                    key={file.id}
                    className="p-2 bg-gray-500 text-gray-100 text-xs rounded-sm flex flex-wrap items-center gap-2"
                  >
                    {file.file?.startsWith("/") ? (
                      <a href={BASE_URL + file.file} target="_blank">
                        <PopoverCol
                          title={file.fileName}
                          className="w-fit"
                          maxLengthValue={30}
                        />
                      </a>
                    ) : (
                      <PopoverCol
                        title={file.fileName}
                        className="w-fit"
                        maxLengthValue={30}
                      />
                    )}
                    <button
                      type="button"
                      onClick={() => {
                        remove(index);
                      }}
                      className="hover:text-rose-400 cursor-pointer"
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

                      append({
                        id: Date.now(),
                        fileName: result.name,
                        file: result.base64,
                        fileExtension: `.${(
                          result.path.split(".").pop() || "png"
                        ).toLowerCase()}`,
                      });

                      e.target.value = "";
                    }}
                  />
                  <label
                    className="cursor-pointer inline-flex items-center rounded-md text-xs font-semibold text-gray-50 py-2 px-3 bg-gray-600 hover:bg-gray-600/60 transition-colors duration-300"
                    htmlFor="file-input"
                  >
                    <span>انتخاب فایل</span>
                  </label>
                </div>
              </div>
            )}
          />
        </div>

        <div className="!space-y-1 sm:col-span-2">
          <FormField
            control={control}
            name="content"
            errors={errors}
            renderField={(field) => (
              <TextAreaUI
                {...field}
                disabled={isPending}
                fullWidth
                label="متن"
                multiline
                minRows={10}
                maxContextLength={MAX_CONTENT_LENGTH}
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
