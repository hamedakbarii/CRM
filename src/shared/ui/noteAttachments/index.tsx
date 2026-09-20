import { FilePreview } from "@/shared/ui/filePreview";

interface NoteAttachment {
  id?: number | string;
  file?: string | null;
  fileName?: string | null;
  fileExtension?: string | null;
}

interface NoteAttachmentsProps {
  files?: NoteAttachment[] | null;
}

export const NoteAttachments = ({ files }: NoteAttachmentsProps) => {
  if (!files?.length) return null;

  return (
    <div className="mt-3  pt-3 flex gap-2">
      <div className="mb-2 flex items-center gap-1.5 text-xs text-slate-500">
        {/* <ICONS.Paperclip className="size-3.5" /> */}
        <span>پیوست:</span>
      </div>
      <div className="flex flex-wrap gap-2">
        {files.map((file, index) => {
          const fileName =
            file.fileName || `پیوست ${index + 1}${file.fileExtension || ""}`;

          return (
            <FilePreview
              key={file.id ?? `${fileName}-${index}`}
              file={{
                id: typeof file.id === "number" ? file.id : index,
                file: file.file,
                fileName,
                fileExtension: file.fileExtension ?? undefined,
              }}
              isServerFile={file.file?.startsWith("/") ?? false}
            />
          );
        })}
      </div>
    </div>
  );
};
