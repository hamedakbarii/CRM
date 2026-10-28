import { useEffect, useState } from "react";
import { ICONS } from "@/shared/constants/icons";
import { getImageSrc } from "@/shared/lib/helper/getImageSrc";
import type JSZip from "jszip";

interface FilePreviewProps {
  file: {
    id: number;
    file?: string | null;
    fileName?: string;
    fileExtension?: string;
  };
  isServerFile: boolean;
  onRemove?: () => void;
}

type FileType =
  | "image"
  | "pdf"
  | "word"
  | "excel"
  | "video"
  | "audio"
  | "archive"
  | "text"
  | "other";

const getFileType = (fileName?: string, fileExtension?: string): FileType => {
  const ext = (
    fileName?.split(".").pop() ||
    fileExtension?.replace(".", "") ||
    ""
  ).toLowerCase();

  if (["jpg", "jpeg", "png", "gif", "webp", "svg", "bmp", "ico"].includes(ext))
    return "image";
  if (["pdf"].includes(ext)) return "pdf";
  if (["doc", "docx", "dot", "dotx"].includes(ext)) return "word";
  if (["xls", "xlsx", "csv"].includes(ext)) return "excel";
  if (["mp4", "avi", "mov", "mkv", "webm"].includes(ext)) return "video";
  if (["mp3", "wav", "ogg", "flac", "aac"].includes(ext)) return "audio";
  if (["zip", "rar", "7z", "tar", "gz"].includes(ext)) return "archive";
  if (
    [
      "txt",
      "json",
      "xml",
      "log",
      "md",
      "html",
      "css",
      "js",
      "ts",
      "config",
    ].includes(ext)
  )
    return "text";

  return "other";
};

const getDataUrl = (base64String: string, fileType: FileType): string => {
  if (!base64String) return "";
  if (base64String.startsWith("data:")) return base64String;

  const mimeTypes: Record<FileType, string> = {
    image: "image/jpeg",
    pdf: "application/pdf",
    word: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    excel: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    video: "video/mp4",
    audio: "audio/mpeg",
    archive: "application/zip",
    text: "text/plain",
    other: "application/octet-stream",
  };

  const mimeType = mimeTypes[fileType];
  return `data:${mimeType};base64,${base64String}`;
};

const getPreviewUrl = (
  url: string | null,
  fileType: FileType,
  isServerFile: boolean,
): string => {
  if (!url) return "";

  // تشخیص اینکه آیا رشته ورودی یک URL است یا یک Base64 خام
  // اگر با http شروع شود یا با / شروع شود، احتمالاً URL است
  const isUrl =
    url.startsWith("http") || url.startsWith("/") || url.startsWith("blob:");

  if (isServerFile) {
    // اگر فایل از سرور می‌آید ولی Base64 خام است (مثل خروجی JSON شما)
    if (!isUrl) {
      return getDataUrl(url, fileType);
    }

    // اگر URL واقعی است
    if (fileType === "archive") {
      return url;
    }
    return getImageSrc(url);
  }

  return getDataUrl(url, fileType);
};

// const getGoogleViewerUrl = (url: string): string => {
//   const encodedUrl = encodeURIComponent(url);
//   return `https://docs.google.com/viewer?url=${encodedUrl}&embedded=true`;
// };

const FileTypeIcon = ({ type }: { type: FileType }) => {
  const iconClass = "size-8 w-3 h-3";

  switch (type) {
    case "image":
      return <ICONS.Image className={`${iconClass} text-green-500`} />;
    case "pdf":
      return <ICONS.FileArchiveIcon className={`${iconClass} text-red-500`} />;
    case "word":
      return <ICONS.FileArchiveIcon className={`${iconClass} text-blue-500`} />;
    case "excel":
      return (
        <ICONS.FileArchiveIcon className={`${iconClass} text-green-600`} />
      );
    case "video":
      return <ICONS.Video className={`${iconClass} text-purple-500`} />;
    case "audio":
      return <ICONS.FileArchiveIcon className={`${iconClass} text-pink-500`} />;
    case "archive":
      return (
        <ICONS.FileArchiveIcon className={`${iconClass} text-yellow-600`} />
      );
    case "text":
      return <ICONS.Test className={`${iconClass} text-indigo-500`} />;
    default:
      return <ICONS.File className={`${iconClass} text-gray-500`} />;
  }
};

const getFileTypeBgColor = (type: FileType): string => {
  switch (type) {
    case "image":
      return "bg-green-50";
    case "pdf":
      return "bg-red-50";
    case "word":
      return "bg-blue-50";
    case "excel":
      return "bg-green-50";
    case "video":
      return "bg-purple-50";
    case "audio":
      return "bg-pink-50";
    case "archive":
      return "bg-yellow-50";
    case "text":
      return "bg-indigo-50";
    default:
      return "bg-gray-50";
  }
};

const getFileTypeLabel = (type: FileType): string => {
  switch (type) {
    case "image":
      return "تصویر";
    case "pdf":
      return "PDF";
    case "word":
      return "Word";
    case "excel":
      return "Excel";
    case "video":
      return "ویدیو";
    case "audio":
      return "صوتی";
    case "archive":
      return "فشرده";
    case "text":
      return "متن";
    default:
      return "فایل";
  }
};

export const FilePreview: React.FC<FilePreviewProps> = ({
  file,
  isServerFile,
  onRemove,
}) => {
  const [showPreview, setShowPreview] = useState(false);
  const [archiveZip, setArchiveZip] = useState<JSZip | null>(null);
  const [archiveError, setArchiveError] = useState("");

  const fileUrl = file.file || null;
  const fileType = getFileType(file.fileName, file.fileExtension);
  const canPreview = [
    "image",
    "pdf",
    "archive",
    "word",
    "excel",
    "video",
    "audio",
    "text",
  ].includes(fileType);
  const previewUrl = getPreviewUrl(fileUrl, fileType, isServerFile);

  // برای دانلود هم همان previewUrl را استفاده می‌کنیم تا مطمئن باشیم Base64 درست است
  const downloadUrl = previewUrl;

  useEffect(() => {
    if (!showPreview || fileType !== "archive" || !previewUrl) return;

    let isCancelled = false;

    const loadArchive = async () => {
      try {
        const response = await fetch(previewUrl);
        if (!response.ok) throw new Error("Unable to load archive");

        const { default: JSZipLibrary } = await import("jszip");
        const zip = await JSZipLibrary.loadAsync(await response.arrayBuffer());
        if (!isCancelled) setArchiveZip(zip);
      } catch {
        if (!isCancelled) setArchiveError("باز کردن فایل ZIP ناموفق بود");
      }
    };

    void loadArchive();
    return () => {
      isCancelled = true;
    };
  }, [showPreview, fileType, previewUrl]);

  const downloadArchiveEntry = async (entry: JSZip.JSZipObject) => {
    try {
      const blob = await entry.async("blob");
      const objectUrl = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = objectUrl;
      link.download = entry.name.split("/").filter(Boolean).pop() || entry.name;
      link.click();
      URL.revokeObjectURL(objectUrl);
    } catch {
      setArchiveError("دانلود فایل داخل آرشیو ناموفق بود");
    }
  };

  const openPreview = () => {
    if (fileType === "archive") {
      setArchiveZip(null);
      setArchiveError("");
    }
    setShowPreview(true);
  };

  const renderPreviewContent = () => {
    if (!previewUrl) {
      return (
        <div className="flex items-center justify-center h-full text-gray-500">
          فایل یافت نشد
        </div>
      );
    }

    if (fileType === "archive") {
      const entries = Object.entries(archiveZip?.files ?? {});

      if (!archiveZip && !archiveError) {
        return (
          <div className="flex h-full items-center justify-center text-gray-500">
            در حال باز کردن فایل ZIP...
          </div>
        );
      }

      if (archiveError) {
        return (
          <div className="flex h-full items-center justify-center text-red-600">
            {archiveError}
          </div>
        );
      }

      if (entries.length === 0) {
        return (
          <div className="flex h-full items-center justify-center text-gray-500">
            این آرشیو خالی است
          </div>
        );
      }

      return (
        <div className="h-full overflow-auto bg-white p-3">
          <ul className="divide-y divide-gray-200">
            {entries.map(([name, entry]) => (
              <li key={name} className="flex min-w-0 items-center gap-3 py-2">
                <ICONS.File className="size-4 shrink-0 text-gray-500" />
                <span className="min-w-0 flex-1 truncate text-sm" title={name}>
                  {name}
                </span>
                {!entry.dir && (
                  <button
                    type="button"
                    onClick={() => void downloadArchiveEntry(entry)}
                    className="rounded p-1.5 text-blue-600 hover:bg-blue-50"
                    title="دانلود فایل"
                    aria-label={`دانلود ${name}`}
                  >
                    <ICONS.Download className="size-4" />
                  </button>
                )}
              </li>
            ))}
          </ul>
        </div>
      );
    }

    if (fileType === "image") {
      return (
        <div className="flex items-center justify-center h-full p-4 bg-gray-100">
          <img
            src={previewUrl}
            alt={file.fileName}
            className="max-w-full max-h-full object-contain rounded-lg shadow-lg"
            style={{
              maxHeight: "calc(90vh - 120px)",
              width: "auto",
              height: "auto",
            }}
          />
        </div>
      );
    }

    if (fileType === "text") {
      return (
        <div className="flex flex-col h-full p-6 bg-white items-center justify-center">
          <pre className="font-mono text-sm overflow-auto whitespace-pre-wrap max-h-full text-gray-800">
            {previewUrl.startsWith("data:")
              ? "پیش‌نمایش برای این فایل در دسترس نیست. لطفاً دانلود کنید."
              : "بارگیری..."}
          </pre>
        </div>
      );
    }

    // برای فایل‌های PDF، Word و Excel از iframe استفاده می‌کنیم
    // چون در کد اصلاح شده، previewUrl برای Base64 به درستی به data:application/... تبدیل می‌شود
    return (
      <iframe
        src={previewUrl}
        title={file.fileName}
        className="w-full h-full border-0"
      />
    );
  };

  return (
    <div className="relative group flex items-center gap-2 px-2 bg-gray-50 border border-gray-200 rounded-lg hover:border-gray-300 transition-colors min-w-[200px] max-w-[250px]">
      <div
        className={`w-12 h-6 shrink-0 rounded-lg flex items-center justify-center ${getFileTypeBgColor(fileType)} ${canPreview ? "cursor-pointer hover:opacity-80" : ""}`}
        onClick={() => canPreview && openPreview()}
      >
        {fileUrl && fileType === "image" ? (
          <img
            src={previewUrl}
            alt={file.fileName}
            className="w-full h-full object-cover rounded-lg"
            onError={(e) => {
              const target = e.currentTarget;
              target.style.display = "none";
              target.nextElementSibling?.classList.remove("hidden");
            }}
          />
        ) : (
          <FileTypeIcon type={fileType} />
        )}
        {fileUrl && fileType === "image" && (
          <div className="hidden absolute inset-0 items-center justify-center">
            <FileTypeIcon type={fileType} />
          </div>
        )}
      </div>

      <div className="flex flex-row gap-3 min-w-0 flex-1">
        {fileUrl ? (
          <span
            rel="noopener noreferrer"
            className="text-xs text-blue-600 hover:text-blue-800 truncate block"
            title={file.fileName}
          >
            {file.fileName}
          </span>
        ) : (
          <span
            className="text-xs text-gray-700 truncate block"
            title={file.fileName}
          >
            {file.fileName}
          </span>
        )}
        <span className="text-[10px] text-gray-400">
          {getFileTypeLabel(fileType)}
        </span>
      </div>

      {onRemove && (
        <button
          onClick={onRemove}
          className="p-1.5 hover:bg-red-100 rounded-full transition-colors opacity-0 group-hover:opacity-100"
          title="حذف فایل"
        >
          <ICONS.Close className="size-4 text-red-500" />
        </button>
      )}

      {showPreview && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50"
          onClick={() => setShowPreview(false)}
        >
          <div
            className="bg-white rounded-lg shadow-xl w-[90vw] h-[90vh] max-w-5xl flex flex-col m-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between p-3 border-b">
              <span className="font-semibold text-sm truncate pr-2">
                {file.fileName}
              </span>
              <button
                onClick={() => setShowPreview(false)}
                className="p-1 hover:bg-gray-100 rounded-full"
              >
                <ICONS.Close className="size-5" />
              </button>
            </div>

            <div className="flex-1 bg-gray-100 overflow-hidden">
              {renderPreviewContent()}
            </div>

            <div className="flex items-center p-3 gap-2">
              <a
                href={downloadUrl}
                download={file.fileName}
                className="px-4 py-2 bg-blue-600 text-white text-sm rounded-md hover:bg-blue-700 transition-colors flex items-center gap-1 whitespace-nowrap"
              >
                <ICONS.Download className="size-4" />
                دانلود
              </a>
              <div className="grow" />
              <button
                onClick={() => setShowPreview(false)}
                className="px-4 py-2 bg-gray-200 text-gray-700 text-sm rounded-md hover:bg-gray-300 transition-colors"
              >
                بستن
              </button>
              <div className="grow" />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
