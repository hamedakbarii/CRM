import { ICONS } from "@/shared/constants/icons";
import { getImageSrc } from "@/shared/lib/helper/getImageSrc";

interface NoteAttachment {
  id?: number | string;
  file?: string | null;
  fileName?: string | null;
  fileExtension?: string | null;
}

interface NoteAttachmentsProps {
  files?: NoteAttachment[] | null;
}

const getFileUrl = (file?: string | null) => {
  if (!file) return "";
  if (file.startsWith("data:")) return file;
  if (file.startsWith("/")) return getImageSrc(file);
  return `data:application/octet-stream;base64,${file}`;
};

export const NoteAttachments = ({ files }: NoteAttachmentsProps) => {
  if (!files?.length) return null;

  return (
    <div className="mt-3 border-t border-slate-100 pt-3">
      <div className="mb-2 flex items-center gap-1.5 text-xs text-slate-500">
        <ICONS.Paperclip className="size-3.5" />
        <span>پیوست</span>
      </div>
      <div className="flex flex-col gap-2">
        {files.map((file, index) => {
          const url = getFileUrl(file.file);
          const fileName =
            file.fileName || `پیوست ${index + 1}${file.fileExtension || ""}`;

          return url ? (
            <a
              key={file.id ?? `${fileName}-${index}`}
              href={url}
              target="_blank"
              rel="noreferrer"
              download={fileName}
              className="flex min-w-0 items-center gap-2 text-xs text-slate-600 transition-colors hover:text-primary-dark"
            >
              <ICONS.File className="size-4 shrink-0 text-slate-400" />
              <span className="truncate" title={fileName}>
                {fileName}
              </span>
              <ICONS.Download className="size-3.5 shrink-0 text-slate-400" />
            </a>
          ) : (
            <div
              key={file.id ?? `${fileName}-${index}`}
              className="flex min-w-0 items-center gap-2 text-xs text-slate-500"
            >
              <ICONS.File className="size-4 shrink-0 text-slate-400" />
              <span className="truncate" title={fileName}>
                {fileName}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
};
