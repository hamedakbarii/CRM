import { ICONS } from "../constants/icons";
import { cn } from "../lib";
import { ButtonUI } from "../ui/buttonUI";

interface SidebarFilterProps {
  disabled?: boolean;
  onSearch: () => Promise<void> | void;
  children: React.ReactNode;
  className?: string;
}

export const SidebarFilter = ({
  onSearch,
  disabled,
  className,
  children,
}: SidebarFilterProps) => {
  const handleSearch = (e: React.SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();
    e.stopPropagation();

    onSearch();
  };

  return (
    <form onSubmit={handleSearch} className={cn("!space-y-3", className)}>
      {children}

      <ButtonUI
        fullWidth
        type="submit"
        disabled={disabled}
        className="!py-2 !sticky bottom-0 z-10 !bg-gray-700"
        endIcon={<ICONS.Search className="size-4" />}
      >
        جستجو
      </ButtonUI>
    </form>
  );
};
