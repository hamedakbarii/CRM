import { ToShamsiDate } from "@/shared/lib/helper/dateTimeHelper";

import { useAppSelector } from "@/app/store/hooks/useAppSelector";
import { DialogUI } from "@/shared/ui/dialogUI";
import CustomerActivities from "@/shared/modules/customerActivities/ui";

interface CustomerActivityModalProps {
  date: string;
  onClose: () => void;
}

export const CustomerActivityModal = ({
  date,
  onClose,
}: CustomerActivityModalProps) => {
  const { userInfo } = useAppSelector((s) => s.user);

  const handleClose = () => {
    onClose();
  };

  return (
    <DialogUI
      open
      title={`فعالیت‌ها لغایت ${ToShamsiDate(date)}`}
      onClose={handleClose}
      fullScreen
    >
      <CustomerActivities
        completionTime={date}
        employeeId={userInfo?.employeeId ?? undefined}
      />
    </DialogUI>
  );
};
