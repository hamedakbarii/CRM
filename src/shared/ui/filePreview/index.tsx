// components/filePreview.tsx
import { useState, useCallback, useEffect, useRef } from "react";
import { ICONS } from "@/shared/constants/icons";
import { getImageSrc } from "@/shared/lib/helper/getImageSrc";

interface FilePreviewProps {
  file: {
    id: number;
    file?: string | null;
    fileName?: string;
    fileExtension?: string;
  };
  isServerFile: boolean;
  onRemove: () => void;
}

type FileType =
  | 'image'
  | 'pdf'
  | 'word'
  | 'excel'
  | 'video'
  | 'audio'
  | 'archive'
  | 'text'
  | 'other';

const getFileType = (fileName?: string, fileExtension?: string): FileType => {
  const ext = (fileName?.split('.').pop() || fileExtension?.replace('.', '') || '').toLowerCase();

  if (['jpg', 'jpeg', 'png', 'gif', 'webp', 'svg', 'bmp', 'ico'].includes(ext)) return 'image';
  if (['pdf'].includes(ext)) return 'pdf';
  if (['doc', 'docx', 'dot', 'dotx'].includes(ext)) return 'word';
  if (['xls', 'xlsx', 'csv'].includes(ext)) return 'excel';
  if (['mp4', 'avi', 'mov', 'mkv', 'webm'].includes(ext)) return 'video';
  if (['mp3', 'wav', 'ogg', 'flac', 'aac'].includes(ext)) return 'audio';
  if (['zip', 'rar', '7z', 'tar', 'gz'].includes(ext)) return 'archive';
  if (['txt', 'json', 'xml', 'log', 'md', 'html', 'css', 'js', 'ts', 'config'].includes(ext)) return 'text';

  return 'other';
};

const getDataUrl = (base64String: string, fileType: FileType): string => {
  if (!base64String) return '';
  if (base64String.startsWith('data:')) return base64String;

  const mimeTypes: Record<FileType, string> = {
    image: 'image/jpeg',
    pdf: 'application/pdf',
    word: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    excel: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    video: 'video/mp4',
    audio: 'audio/mpeg',
    archive: 'application/zip',
    text: 'text/plain',
    other: 'application/octet-stream',
  };

  const mimeType = mimeTypes[fileType];
  return `data:${mimeType};base64,${base64String}`;
};

const getPreviewUrl = (url: string | null, fileType: FileType, isServerFile: boolean): string => {
  if (!url) return '';

  if (isServerFile) {
    return getImageSrc(url);
  }

  return getDataUrl(url, fileType);
};

const getGoogleViewerUrl = (url: string): string => {
  const encodedUrl = encodeURIComponent(url);
  return `https://docs.google.com/viewer?url=${encodedUrl}&embedded=true`;
};

const FileTypeIcon = ({ type }: { type: FileType }) => {
  const iconClass = "w-3 h-3";

  switch (type) {
    case 'image':
      return <ICONS.Image className={`${iconClass} text-green-500`} />;
    case 'pdf':
      return <ICONS.FileArchiveIcon className={`${iconClass} text-red-500`} />;
    case 'word':
      return <ICONS.FileArchiveIcon className={`${iconClass} text-blue-500`} />;
    case 'excel':
      return <ICONS.FileArchiveIcon className={`${iconClass} text-green-600`} />;
    case 'video':
      return <ICONS.Video className={`${iconClass} text-purple-500`} />;
    case 'audio':
      return <ICONS.FileArchiveIcon className={`${iconClass} text-pink-500`} />;
    case 'archive':
      return <ICONS.FileArchiveIcon className={`${iconClass} text-yellow-600`} />;
    case 'text':
      return <ICONS.Test className={`${iconClass} text-indigo-500`} />;
    default:
      return <ICONS.File className={`${iconClass} text-gray-500`} />;
  }
};

const getFileTypeBgColor = (type: FileType): string => {
  switch (type) {
    case 'image': return 'bg-green-50';
    case 'pdf': return 'bg-red-50';
    case 'word': return 'bg-blue-50';
    case 'excel': return 'bg-green-50';
    case 'video': return 'bg-purple-50';
    case 'audio': return 'bg-pink-50';
    case 'archive': return 'bg-yellow-50';
    case 'text': return 'bg-indigo-50';
    default: return 'bg-gray-50';
  }
};

const getFileTypeLabel = (type: FileType): string => {
  switch (type) {
    case 'image': return 'تصویر';
    case 'pdf': return 'PDF';
    case 'word': return 'Word';
    case 'excel': return 'Excel';
    case 'video': return 'ویدیو';
    case 'audio': return 'صوتی';
    case 'archive': return 'فشرده';
    case 'text': return 'متن';
    default: return 'فایل';
  }
};

export const FilePreview: React.FC<FilePreviewProps> = ({
  file,
  isServerFile,
  onRemove,
}) => {
  const [showPreview, setShowPreview] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const previewRef = useRef<HTMLDivElement>(null);

  const fileUrl = file.file || null;
  const fileType = getFileType(file.fileName, file.fileExtension);
  const canPreview = ['image', 'pdf', 'word', 'excel', 'video', 'audio', 'text'].includes(fileType);
  const previewUrl = getPreviewUrl(fileUrl, fileType, isServerFile);
  const downloadUrl = isServerFile ? getImageSrc(fileUrl ?? "") : previewUrl;

  const goToPage = useCallback((direction: 'prev' | 'next') => {
    if (previewRef.current) {
      const container = previewRef.current;
      const scrollWidth = container.scrollWidth;
      const containerWidth = container.clientWidth;
      const pageWidth = containerWidth * 0.9;

      if (direction === 'prev') {
        setCurrentPage(prev => Math.max(1, prev - 1));
        container.scrollBy({ left: -pageWidth, behavior: 'smooth' });
      } else {
        setCurrentPage(prev => Math.min(totalPages, prev + 1));
        container.scrollBy({ left: pageWidth, behavior: 'smooth' });
      }
    }
  }, [totalPages]);

  const calculateTotalPages = useCallback(() => {
    if (previewRef.current) {
      const container = previewRef.current;
      const scrollWidth = container.scrollWidth;
      const containerWidth = container.clientWidth;
      setTotalPages(Math.ceil(scrollWidth / containerWidth) || 1);
    }
  }, []);

  useEffect(() => {
    const container = previewRef.current;
    if (!container) return;

    const handleScroll = () => {
      const scrollLeft = container.scrollLeft;
      const containerWidth = container.clientWidth;
      setCurrentPage(Math.ceil((scrollLeft / containerWidth) + 1));
    };

    container.addEventListener('scroll', handleScroll);
    calculateTotalPages();

    return () => container.removeEventListener('scroll', handleScroll);
  }, [calculateTotalPages]);

  const renderPreviewContent = () => {
    if (!previewUrl) {
      return (
        <div className="flex items-center justify-center h-full text-gray-500">
          فایل یافت نشد
        </div>
      );
    }

    if (fileType === 'image') {
      return (
        <div className="flex items-center justify-center h-full p-4 bg-gray-100">
          <img
            src={previewUrl}
            alt={file.fileName}
            className="max-w-full max-h-full object-contain rounded-lg shadow-lg"
            style={{
              maxHeight: 'calc(90vh - 120px)',
              width: 'auto',
              height: 'auto',
            }}
          />
        </div>
      );
    }

    if (fileType === 'text') {
      return (
        <div className="flex flex-col h-full p-6 bg-white items-center justify-center">
          <pre className="font-mono text-sm overflow-auto whitespace-pre-wrap max-h-full text-gray-800">
            {previewUrl.startsWith('data:') ? 'چیزی برای پیش نمایش وجود ندارد برای مشاهده دانلود کنید' : 'بارگیری...'}
          </pre>
        </div>
      );
    }

    if ((fileType === 'word' || fileType === 'excel') && isServerFile) {
      return (
        <iframe
          src={getGoogleViewerUrl(previewUrl)}
          title={file.fileName}
          className="w-full h-full border-0"
          sandbox="allow-scripts allow-same-origin"
        />
      );
    }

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
        className={`w-12 h-6 shrink-0 rounded-lg flex items-center justify-center ${getFileTypeBgColor(fileType)} ${canPreview ? 'cursor-pointer hover:opacity-80' : ''}`}
        onClick={() => canPreview && setShowPreview(true)}
      >
        {fileUrl && fileType === 'image' ? (
          <img
            src={previewUrl}
            alt={file.fileName}
            className="w-full h-full object-cover rounded-lg"
            onError={(e) => {
              const target = e.currentTarget as HTMLImageElement;
              target.style.display = 'none';
              target.nextElementSibling?.classList.remove('hidden');
            }}
          />
        ) : (
          <FileTypeIcon type={fileType} />
        )}
        {fileUrl && fileType === 'image' && (
          <div className="hidden absolute inset-0 items-center justify-center">
            <FileTypeIcon type={fileType} />
          </div>
        )}
      </div>

      <div className="flex flex-row gap-3 min-w-0 flex-1">
        {fileUrl ? (
          <a
            className="text-xs text-blue-600 hover:text-blue-800 truncate block"
            title={file.fileName}
          >
            {file.fileName}
          </a>
        ) : (
          <span className="text-xs text-gray-700 truncate block" title={file.fileName}>
            {file.fileName}
          </span>
        )}
        <span className="text-[10px] text-gray-400">
          {getFileTypeLabel(fileType)}
        </span>
      </div>

      <button
        onClick={onRemove}
        className="p-1.5 hover:bg-red-100 rounded-full transition-colors opacity-0 group-hover:opacity-100"
        title="حذف فایل"
      >
        <ICONS.Close className="size-4 text-red-500" />
      </button>

      {showPreview && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
          onClick={() => setShowPreview(false)}
        >
          <div
            className="bg-white rounded-xl shadow-2xl w-[95vw] h-[95vh] max-w-6xl max-h-screen flex flex-col m-2"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className="flex items-center justify-between p-4 border-b border-gray-200">
              <span className="font-semibold text-base truncate pr-2 max-w-[70%]">
                {file.fileName}
              </span>
              <button
                onClick={() => setShowPreview(false)}
                className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                title="بستن"
              >
                <ICONS.Close className="size-5 text-gray-600" />
              </button>
            </div>

            {/* Preview Content */}
            <div
              ref={previewRef}
              className="flex-1 bg-gray-50 overflow-hidden flex overflow-x-auto scrollbar-thin scrollbar-thumb-gray-400 scrollbar-track-gray-100 p-6"
            >
              {renderPreviewContent()}
            </div>

            {/* Footer with Navigation */}
            <div className="flex items-center p-4 gap-3 border-t border-gray-200 bg-gray-50">
              {/* Page Info */}
              <div className="flex items-center gap-2 text-sm text-gray-600 flex-shrink-0">
                <span>صفحه {currentPage} از {totalPages}</span>
              </div>

              {/* Navigation Buttons */}
              <div className="flex items-center gap-2 ml-auto">
                <button
                  onClick={() => goToPage('prev')}
                  disabled={currentPage === 1}
                  className="px-4 py-2 bg-white border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-all flex items-center gap-1 text-sm shadow-sm"
                  title="صفحه قبل"
                >
                  <ICONS.ChevronLeft className="size-4" />
                  قبلی
                </button>

                <button
                  onClick={() => goToPage('next')}
                  disabled={currentPage === totalPages}
                  className="px-4 py-2 bg-white border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-all flex items-center gap-1 text-sm shadow-sm"
                  title="صفحه بعد"
                >
                  بعدی
                  <ICONS.ChevronRight className="size-4" />
                </button>
              </div>

              {/* Download & Close */}
              <div className="flex items-center gap-2 ml-4">
                <a
                  href={downloadUrl}
                  download={file.fileName}
                  className="px-6 py-2.5 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700 transition-all shadow-md flex items-center gap-2 whitespace-nowrap"
                >
                  <ICONS.Download className="size-4" />
                  دانلود
                </a>

                <button
                  onClick={() => setShowPreview(false)}
                  className="px-6 py-2.5 bg-gray-200 text-gray-700 text-sm font-medium rounded-lg hover:bg-gray-300 transition-all shadow-sm"
                >
                  بستن
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};