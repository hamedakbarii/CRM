import { DialogUI } from "@/shared/ui/dialogUI";

import EmployeesPage from "../../../employees/ui";

interface RoleManagementProps {
  onClose: () => void;
}

export const RoleManagement = ({ onClose }: RoleManagementProps) => {
  const handleClose = () => {
    onClose();
  };

  return (
    <DialogUI open title="مدیریت نقش" onClose={handleClose} fullScreen>
      <EmployeesPage isModal />
    </DialogUI>
  );
};
