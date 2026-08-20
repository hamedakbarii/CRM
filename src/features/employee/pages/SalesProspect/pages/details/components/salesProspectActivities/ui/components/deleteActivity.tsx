import { DialogUI } from "@/shared/ui/dialogUI";
import { useSalesProspectActivitiesCtx } from "../context/hooks";
import { deleteActivity } from "@/features/employee/pages/SalesProspect/services";
import { useParams } from "react-router-dom";
import { SubmitButtons } from "@/shared/ui/submitButtons";
import toast from "@/shared/ui/toast";

export default function DeleteActivity() {
  const {
    states: { selectedActivity },
    actions: { setActions },
    handlers: { getAllProspectActivities },
  } = useSalesProspectActivitiesCtx();

  const closeDialog = () => {
    setActions((prev) => ({ ...prev, delete: false }));
  };

  const params = useParams();
  const salesProspectId = params.salesProspectId;

  const deleteHandler = async () => {
    if (!salesProspectId) {
      toast.error("شناسه سرنخ یافت نشد");
      return;
    }

    if (!selectedActivity?.id) {
      toast.error("فعالیت انتخاب نشده است");
      return;
    }

    try {
      const response = await deleteActivity(
        Number(salesProspectId),
        selectedActivity.id,
      );

      if (response?.data) {
        toast.success("فعالیت با موفقیت حذف شد");
        closeDialog();
        await getAllProspectActivities(Number(salesProspectId));
      }
    } catch (error: any) {
      console.error("ERROR_IN_DELETING_ACTIVITY", error);
      toast.error(error?.message || "خطا در حذف فعالیت");
    }
  };

  return (
    <DialogUI open title="حذف فعالیت" onClose={closeDialog} maxWidth="sm">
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
            deleteHandler();
          }}
        >
          <SubmitButtons
            submitLabel="حذف"
            cancelLabel="انصراف"
            onCancel={closeDialog}
          />
        </form>
      </div>
    </DialogUI>
  );
}
