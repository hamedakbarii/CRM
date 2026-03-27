// src/app/routes/privateRoutes/admin/tasks/components/SidebarToggleButton.tsx
import { Menu as MenuIcon } from "lucide-react";

interface SidebarToggleButtonProps {
  onClick: () => void;
  disabled: boolean;
}

export const SidebarToggleButton = ({
  onClick,
  disabled,
}: SidebarToggleButtonProps) => {
  if (disabled) {
    return null;
  }

  return (
    <button
      onClick={onClick}
      className="p-2 rounded-md hover:bg-gray-100 focus:outline-none mb-2 self-start transition-colors translate-y-1 flex lg:hidden"
      aria-label="Toggle Menu"
    >
      <MenuIcon className="w-6 h-6 text-gray-700" />
    </button>
  );
};
