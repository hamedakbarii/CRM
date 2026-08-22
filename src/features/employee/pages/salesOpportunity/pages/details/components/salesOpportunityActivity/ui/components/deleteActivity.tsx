import { DialogUI } from "@/shared/ui/dialogUI";
import { ButtonUI } from "@/shared/ui/buttonUI";
import { deleteOpportunityActivity } from "../../services";
import { useSalesOpportunityActivitiesCtx } from "../context/hooks";
import { useState } from "react";
import { useParams } from "react-router-dom";
import toast from "react-hot-toast";

export default function DeleteActivity({ onActivityUpdated }: any) {
  const {
    states: { actions, selectedActivity },
    actions: { setActions },
  } = useSalesOpportunityActivitiesCtx();

  const [isLoading, setIsLoading] = useState(false);
  const params = useParams();
  console.log(params);

  const salesOpportunityId = params.id;

  const handleDelete = async () => {
    if (!selectedActivity?.id) return;

    setIsLoading(true);
    try {
      const response = await deleteOpportunityActivity(
        Number(salesOpportunityId),
        selectedActivity.id,
      );
      toast.success(response?.data);
      setActions((prev) => ({ ...prev, delete: false }));
      onActivityUpdated();
    } catch (error) {
      console.error("Error deleting activity:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleClose = () => {
    if (!isLoading) {
      setActions((prev) => ({ ...prev, delete: false }));
    }
  };

  return (
    <DialogUI
      open={actions.delete}
      title="حذف فعالیت فرصت"
      onClose={handleClose}
    >
      <div className="flex flex-col gap-4 p-4">
        <p className="text-sm text-gray-700">
          آیا از حذف این فعالیت اطمینان دارید؟
        </p>

        <div className="flex justify-end gap-2 mt-4">
          <ButtonUI onClick={handleClose} disabled={isLoading}>
            انصراف
          </ButtonUI>
          <ButtonUI onClick={handleDelete}>حذف</ButtonUI>
        </div>
      </div>
    </DialogUI>
  );
}
