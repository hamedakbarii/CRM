// import { localStoragesName } from "../constants/enums";
import { ICONS } from "../constants/icons";
import { cn } from "../lib";
// import localStorageUtils from "../lib/utils/localStorage";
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

  // const removeFiltersHandler = () => {
  //   console.log("clikced");
  //   localStorageUtils.removeItem(localStoragesName.taskParamsKey);
  // };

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

      {/* <ButtonUI
        onClick={removeFiltersHandler}
        fullWidth
        disabled={disabled}
        className="!py-2 !sticky bottom-0 z-10 !bg-gray-200 text-black!"
        endIcon={<ICONS.Close className="size-4" />}
      >
        حذف فیلتر ها
      </ButtonUI> */}
    </form>
  );
};
