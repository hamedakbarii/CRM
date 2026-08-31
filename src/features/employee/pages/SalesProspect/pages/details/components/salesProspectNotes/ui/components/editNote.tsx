import { ICONS } from "@/shared/constants/icons";
import { useAbortableCall } from "@/shared/hooks/useAbortableCall";
import fileHelper from "@/shared/lib/helper/fileHelper";
import { IAutoCompleteUIOptions } from "@/shared/ui/autoCompleteUI";
import { DialogUI } from "@/shared/ui/dialogUI";
import { FormField } from "@/shared/ui/formField";
import { PopoverCol } from "@/shared/ui/popoverCol";
import { SubmitButtons } from "@/shared/ui/submitButtons";
import { TextAreaUI } from "@/shared/ui/textAreaUI";
import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { useFieldArray, useForm } from "react-hook-form";
import toast from "react-hot-toast";
import { useSalesProspectNotesCtx } from "../context/hooks";
import { MAX_CONTENT_LENGTH } from "@/shared/modules/customerActivities/schema";
import { getProspectNoteById, updateProspectNote } from "../../services";

type IForm = {
  employee?: IAutoCompleteUIOptions<string, number>;
  content: string;
  files: Array<{
    id: number;
    file?: string;
    fileName: string;
    fileExtension?: string;
  }>;
};

const BASE_URL =
  import.meta.env.VITE_REACT_APP_API_BASE_URL?.replace(/\/api\/?$/, "") ?? "";

export default function EditNote() {
  const {
    states: { selectedNote },
    actions: { setActions, setNotesVersion },
  } = useSalesProspectNotesCtx();
  const { salesProspectId } = useParams<{ salesProspectId: string }>();
  const prospectId = Number(salesProspectId);
  const fileInputId = `edit-note-file-input-${selectedNote?.id ?? "new"}`;
  const [isLoading, setIsLoading] = useState(true);

  const {
    control,
    formState: { errors },
    handleSubmit,
    reset,
  } = useForm<IForm>({
    defaultValues: { content: "", files: [] },
  });

  const { fields, append, remove } = useFieldArray<IForm>({
    control,
    name: "files",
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
          content: note?.content ?? note?.message ?? "",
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
          content: values.content,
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
      contentClassName="!pb-12 !pt-4"
      maxWidth="md"
    >
      <form
        onSubmit={handleSubmit(onSubmit)}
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
                    id={fileInputId}
                    className="w-[0.1px] h-[0.1px] opacity-0 overflow-hidden absolute z-[-1]"
                    onChange={async (e) => {
                      const acceptedFile = e.target.files?.[0];
                      if (!acceptedFile) return;

                      const base64 = (
                        (await fileHelper().toBase64(acceptedFile)) as string
                      ).replace(/^data:.+;base64,/, "");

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
                    htmlFor={fileInputId}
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
                disabled={isPending || isLoading}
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
}
