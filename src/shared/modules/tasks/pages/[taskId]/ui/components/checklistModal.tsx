import { getCheckListItem } from "@/shared/modules/tasks/services";
import { IChecklistItem } from "@/shared/modules/tasks/services/models/checkList";
import { IGetTaskResponse } from "@/shared/modules/tasks/services/models/getTask";
import { DialogUI } from "@/shared/ui/dialogUI";
import { SubmitButtons } from "@/shared/ui/submitButtons";
import { Checkbox, FormControlLabel, FormGroup } from "@mui/material";
import { useState, useEffect } from "react";
import toast from "react-hot-toast";

interface ICheckListModalProps {
  onClose: () => void;
  onConfirm: (selectedIds: number[]) => void;
  task: IGetTaskResponse | null;
  isPending?: boolean;
}

export default function CheckListModal({
  onClose,
  onConfirm,
  task,
  isPending = false,
}: ICheckListModalProps) {
  const [selectedIds, setSelectedIds] = useState<number[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [checklistData, setChecklistData] = useState<{
    frontEnd: IChecklistItem[];
    backEnd: IChecklistItem[];
    devOps: IChecklistItem[];
  }>({
    frontEnd: [],
    backEnd: [],
    devOps: [],
  });

  const fetchChecklistItems = async () => {
    if (!task?.id) return;

    setIsLoading(true);
    try {
      const response = await getCheckListItem();
      console.log("Checklist items from server:", response);

      let frontEnd: IChecklistItem[] = [];
      let backEnd: IChecklistItem[] = [];
      let devOps: IChecklistItem[] = [];

      if (response?.data) {
        if (response.data.frontEndCheckList) {
          frontEnd = response.data.frontEndCheckList.map((item) => ({
            id: item.id,
            title: item.title,
            section: item.section || "FrontEnd",
            isChecked: false,
          }));
        }

        if (response.data.backEndCheckList) {
          backEnd = response.data.backEndCheckList.map((item) => ({
            id: item.id,
            title: item.title,
            section: item.section || "BackEnd",
            isChecked: false,
          }));
        }

        if (response.data.devOpsCheckList) {
          devOps = response.data.devOpsCheckList.map((item) => ({
            id: item.id,
            title: item.title,
            section: item.section || "DevOps",
            isChecked: false,
          }));
        }
      } else if (Array.isArray(response)) {
        const allItems = response;
        frontEnd = allItems
          .filter((item) => item.section === "FrontEnd")
          .map((item) => ({ ...item, isChecked: false }));
        backEnd = allItems
          .filter((item) => item.section === "BackEnd")
          .map((item) => ({ ...item, isChecked: false }));
        devOps = allItems
          .filter((item) => item.section === "DevOps")
          .map((item) => ({ ...item, isChecked: false }));
      }

      setChecklistData({ frontEnd, backEnd, devOps });

      const taskFrontEnd = task?.taskCheckListDto?.frontEndCheckList || [];
      const taskBackEnd = task?.taskCheckListDto?.backEndCheckList || [];
      const taskDevOps = task?.taskCheckListDto?.devOpsCheckList || [];

      const initiallySelected = [
        ...taskFrontEnd.map((item) => item.id),
        ...taskBackEnd.map((item) => item.id),
        ...taskDevOps.map((item) => item.id),
      ];
      setSelectedIds(initiallySelected);
    } catch (err) {
      console.error("Error fetching checklist items:", err);
      toast.error("خطا در دریافت لیست چک‌لیست");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchChecklistItems();
  }, [task?.id]);

  const handleToggleItem = (itemId: number) => {
    setSelectedIds((prev) => {
      if (prev.includes(itemId)) {
        return prev.filter((id) => id !== itemId);
      } else {
        return [...prev, itemId];
      }
    });
  };

  const handleSelectAll = (items: IChecklistItem[]) => {
    const allIds = items.map((item) => item.id);
    const allSelected = allIds.every((id) => selectedIds.includes(id));

    if (allSelected) {
      setSelectedIds((prev) => prev.filter((id) => !allIds.includes(id)));
    } else {
      setSelectedIds((prev) => {
        const newIds = allIds.filter((id) => !prev.includes(id));
        return [...prev, ...newIds];
      });
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (selectedIds.length === 0) {
      toast.error("لطفاً حداقل یک آیتم از چک‌لیست را انتخاب کنید");
      return;
    }

    onConfirm(selectedIds);
    // onClose();
  };

  const renderChecklistSection = (title: string, items: IChecklistItem[]) => {
    if (items.length === 0) return null;

    const allSelected = items.every((item) => selectedIds.includes(item.id));

    return (
      <div className="mb-4 border-b pb-3 last:border-b-0">
        <div className="flex items-center justify-between mb-2">
          <h4 className="font-semibold text-sm text-gray-700">{title}</h4>
          {items.length > 1 && (
            <button
              type="button"
              onClick={() => handleSelectAll(items)}
              className="text-xs text-blue-600 hover:text-blue-800 transition-colors"
            >
              {allSelected ? "لغو همه" : "انتخاب همه"}
            </button>
          )}
        </div>
        <FormGroup>
          {items.map((item) => (
            <FormControlLabel
              key={item.id}
              control={
                <Checkbox
                  checked={selectedIds.includes(item.id)}
                  onChange={() => handleToggleItem(item.id)}
                  size="small"
                  disabled={isPending || isLoading}
                  sx={{
                    "&.Mui-checked": {
                      color: "#1976d2",
                    },
                  }}
                />
              }
              label={<span className="text-sm">{item.title}</span>}
            />
          ))}
        </FormGroup>
      </div>
    );
  };

  const totalItems =
    checklistData.frontEnd.length +
    checklistData.backEnd.length +
    checklistData.devOps.length;

  // const selectedCount = selectedIds.length;

  if (isLoading) {
    return (
      <DialogUI open title="چک‌لیست انجام تسک" onClose={onClose}>
        <div className="flex justify-center items-center py-12">
          <div className="flex flex-col items-center gap-3">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-900"></div>
            <p className="text-gray-500 text-sm">در حال دریافت چک‌لیست...</p>
          </div>
        </div>
      </DialogUI>
    );
  }

  return (
    <DialogUI open title="چک‌لیست انجام تسک" onClose={onClose}>
      <form onSubmit={handleSubmit}>
        <div className="py-2 px-1">
          <div className="flex justify-between items-center mb-3">
            {/* <p className="text-sm text-gray-600">
              {selectedCount} از {totalItems} آیتم انتخاب شده
            </p> */}
            {/* <span className="text-xs text-gray-400 bg-gray-100 px-2 py-1 rounded">
              {task?.title || "تسک"}
            </span> */}
          </div>

          <div className="max-h-96 overflow-y-auto pr-1 space-y-1">
            {renderChecklistSection("فرانت‌اند", checklistData.frontEnd)}
            {renderChecklistSection(" بک‌اند", checklistData.backEnd)}
            {renderChecklistSection(" دواپس", checklistData.devOps)}

            {totalItems === 0 && (
              <div className="text-center py-8 text-gray-500">
                <p className="text-base">
                  هیچ آیتم چک‌لیستی برای این تسک تعریف نشده است
                </p>
                <p className="text-xs mt-1 text-gray-400">
                  برای ادامه، ابتدا چک‌لیست را تکمیل کنید
                </p>
              </div>
            )}
          </div>
        </div>

        <div className="flex justify-center gap-3 pt-3 border-t mt-2">
          <SubmitButtons
            loading={isPending}
            disabled={isPending || isLoading || totalItems === 0}
            isShowCancelBtn={true}
            onCancel={onClose}
            submitLabel="ثبت و ادامه"
          />
        </div>
      </form>
    </DialogUI>
  );
}
