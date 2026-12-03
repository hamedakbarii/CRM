import { ICONS } from "@/shared/constants/icons";

interface ShowAllButtonProps {
  onClick: () => void;
}

export const ShowAllButton = ({ onClick }: ShowAllButtonProps) => {
  return (
    <button
      type="button"
      onClick={onClick}
      className="mt-2 flex h-9 w-full shrink-0 items-center justify-center gap-1 rounded-md border border-gray-200 bg-gray-50 text-xs font-medium text-gray-600 transition-colors hover:border-sky-200 hover:bg-sky-50 hover:text-sky-700"
    >
      نمایش همه
      <ICONS.ChevronLeft className="size-4" />
    </button>
  );
};
