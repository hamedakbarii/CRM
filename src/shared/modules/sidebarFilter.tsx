import { localStoragesName } from "../constants/enums";
import { ICONS } from "../constants/icons";
import { cn } from "../lib";
import localStorageUtils from "../lib/utils/localStorage";
import { ButtonUI } from "../ui/buttonUI";

interface SidebarFilterProps {
  disabled?: boolean;
  onSearch: () => Promise<void> | void;
  onRemoveFilters?: () => Promise<void> | void;
  children: React.ReactNode;
  className?: string;
}

export const SidebarFilter = ({
  onSearch,
  onRemoveFilters,
  disabled,
  className,
  children,
}: SidebarFilterProps) => {
  const handleSearch = (e: React.SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();
    e.stopPropagation();

    onSearch();
  };

  const removeFiltersHandler = () => {
    localStorageUtils.removeItem(localStoragesName.taskParamsKey);
    onRemoveFilters?.();
  };

  return (
    <form
      onSubmit={handleSearch}
      className={cn("flex min-h-0 flex-1 flex-col", className)}
    >
      <div className="sidebar-filter-scroll flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto overflow-x-hidden pe-1 [&>*]:!m-0 [&_.MuiFormControl-root]:!m-0">
        {children}
      </div>

      <div className="shrink-0 space-y-2 border-t border-gray-100 bg-white pt-3">
        <ButtonUI
          fullWidth
          type="submit"
          disabled={disabled}
          className="!py-2 !bg-gray-700"
          endIcon={<ICONS.Search className="size-4" />}
        >
          جستجو
        </ButtonUI>

        <ButtonUI
          type="button"
          onClick={removeFiltersHandler}
          fullWidth
          disabled={disabled}
          className="!py-2 !bg-gray-200 text-black!"
          endIcon={<ICONS.Close className="size-4" />}
        >
          حذف فیلتر ها
        </ButtonUI>
      </div>
    </form>
  );
};
