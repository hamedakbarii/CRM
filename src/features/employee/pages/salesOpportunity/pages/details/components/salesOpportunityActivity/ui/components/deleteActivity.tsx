import { DialogUI } from "@/shared/ui/dialogUI";
import { deleteOpportunityActivity } from "../../services";
import { useSalesOpportunityActivitiesCtx } from "../context/hooks";
import { useState } from "react";
import { useParams } from "react-router-dom";
import toast from "react-hot-toast";
import { SubmitButtons } from "@/shared/ui/submitButtons";

export default function DeleteActivity({ onActivityUpdated }: any) {
  const {
    states: { selectedActivity },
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
    <DialogUI open title="حذف فعالیت فرصت" onClose={handleClose} maxWidth="sm">
      <div className="p-4">
        <div className="mb-6 text-center">
          <div className="text-4xl mb-4">⚠️</div>
          <h3 className="text-lg font-semibold text-gray-900 mb-2">
            آیا از حذف این فعالیت اطمینان دارید؟
          </h3>

          <p className="text-xs text-red-500 mt-2">
            توجه: این عملیات غیرقابل بازگشت است!
          </p>
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleDelete();
          }}
        >
          <SubmitButtons
            submitLabel="حذف"
            cancelLabel="انصراف"
            onCancel={handleClose}
          />
        </form>
      </div>
    </DialogUI>
  );
}
