/* eslint-disable react-hooks/set-state-in-effect */
import MuiTable, { IColumn } from "@/shared/ui/table/muiTable";
import { useTabCtx } from "@/app/providers/tabProvider/hooks";
import {
  EmployeeRoutes,
  EmployeeRoutesLabel,
} from "@/app/routes/privateRoutes/employee/types";
import { useSalesOpportunityCtx } from "../context/hooks";
import { useEffect, useState } from "react";
import {
  toPersianDigits,
  toPersianTimes,
  ToShamsiDate,
} from "@/shared/lib/helper/dateTimeHelper";
import { TooltipUI } from "@/shared/ui/tooltipUI";
import { ICONS } from "@/shared/constants/icons";
import { deleteOpportunity, getStagesSelectList } from "../../services";
import toast from "react-hot-toast";
import { DialogUI } from "@/shared/ui/dialogUI";
import { SubmitButtons } from "@/shared/ui/submitButtons";
import { cn } from "@/shared/lib";

interface Stage {
  key: number;
  label: string;
}

// هر مرحله یک رنگ مخصوص به خودش دارد (۵: فروش موفق، ۶: فروش ناموفق)
const stageBadgeColors = [
  "bg-slate-100 text-slate-600 ring-slate-200",
  "bg-sky-50 text-sky-700 ring-sky-200",
  "bg-violet-50 text-violet-700 ring-violet-200",
  "bg-amber-50 text-amber-700 ring-amber-200",
  "bg-orange-50 text-orange-700 ring-orange-200",
  "bg-emerald-50 text-emerald-700 ring-emerald-200",
  "bg-rose-50 text-rose-700 ring-rose-200",
  "bg-cyan-50 text-cyan-700 ring-cyan-200",
  "bg-indigo-50 text-indigo-700 ring-indigo-200",
];

const getStageBadgeClass = (stage: number) =>
  stageBadgeColors[Math.abs(stage) % stageBadgeColors.length];

export const Table = () => {
  const {
    states: {
      isLoading,
      pageNumber,
      pageSize,
      selectedSalesOpportunity,
      salesOpportunityList,
    },
    actions: { setPageNumber, setPageSize, setSelectedSalesOpportunity },
    handlers: { getAllSalesOpportunityAsync },
  } = useSalesOpportunityCtx();

  const [stages, setStages] = useState<Stage[]>([]);
  const [isShowDeleteModal, setIsShowDeleteModal] = useState(false);
  const [selectedOpportunityForDelete, setSelectedOpportunityForDelete] =
    useState<any>();
  const [isDeleting, setIsDeleting] = useState(false);

  const {
    handlers: { onNavigate },
  } = useTabCtx();

  const closeDeleteModal = () => {
    if (isDeleting) return;
    setIsShowDeleteModal(false);
    setSelectedOpportunityForDelete(undefined);
  };

  const deleteHandler = async () => {
    const opportunityId = selectedOpportunityForDelete?.id;
    if (!opportunityId) return;

    setIsDeleting(true);
    try {
      const response = await deleteOpportunity(opportunityId);
      toast.success(response?.data);
      await getAllSalesOpportunityAsync();
      setIsShowDeleteModal(false);
      setSelectedOpportunityForDelete(undefined);
    } catch (error) {
      console.error("Error deleting opportunity:", error);
    } finally {
      setIsDeleting(false);
    }
  };

  const fetchStages = async () => {
    const response = await getStagesSelectList({});
    setStages(response?.data);
  };

  const columns: IColumn<any>[] = [
    {
      key: "createDate",
      dataIndex: "createDate",
      title: "تاریخ ایجاد",
      width: 10,
      render: (v) => {
        if (!v) return "-";

        const datePart = v.split("T")[0]; // "2026-08-11"
        const timePart = v.split("T")[1]?.split(".")[0]; // "08:38:27"

        return (
          <div className="flex justify-center items-center gap-2">
            <span className="text-xs text-gray-500">
              {toPersianTimes(timePart || v)}
            </span>
            <span className="text-xs font-medium">
              {ToShamsiDate(datePart)}
            </span>
          </div>
        );
      },
    },
    {
      key: "title",
      dataIndex: "title",
      title: "عنوان",
      width: 220,
      render: (v, r) => (
        <button
          className="hover:underline cursor-pointer text-xs text-primary-dark"
          onClick={() => {
            onNavigate({
              title: `${EmployeeRoutesLabel[EmployeeRoutes.SalesOpportunity]} ${r.title}`,
              path: `${EmployeeRoutes.SalesOpportunity}/details/${r.id}`,
            });
          }}
        >
          {v}
        </button>
      ),
    },
    {
      key: "salesOpportunityStage",
      dataIndex: "salesOpportunityStage",
      title: "مرحله",
      width: 100,
      render: (v) => {
        if (v === undefined || v === null) return "-";

        const stage = stages?.find((item) => item.key === v);
        return (
          <div className="flex justify-center items-center">
            <span
              className={cn(
                "flex justify-center items-center rounded-full w-20 py-0.5 text-xs ring-1 ring-inset",
                getStageBadgeClass(Number(v)),
              )}
            >
              {stage?.label || `مرحله ${v}`}
            </span>
          </div>
        );
      },
    },
    {
      key: "updateDate",
      dataIndex: "updateDate",
      title: "تاریخ ویرایش",
      width: 50,
      render: (v) => {
        if (!v) return "-";

        const datePart = v.split("T")[0]; // "2026-08-11"
        const timePart = v.split("T")[1]?.split(".")[0]; // "08:38:27"

        return (
          <div className="flex justify-center items-center gap-2">
            <span className="text-xs text-gray-500">
              {toPersianTimes(timePart || v)}
            </span>
            <span className="text-xs font-medium">
              {ToShamsiDate(datePart)}
            </span>
          </div>
        );
      },
    },
    {
      key: "salesProbability",
      dataIndex: "salesProbability",
      title: "احتمال فروش",
      width: 80,
      render: (v) => (
        <span className="text-xs">{v ? `${toPersianDigits(v)}%` : "-"}</span>
      ),
    },

    {
      key: "lastUpdateActivityDate",
      dataIndex: "lastUpdateActivityDate",
      title: "تاریخ آخرین فعالیت",
      width: 150,
      render: (v) => {
        if (!v) return "-";

        const datePart = v.split("T")[0]; // "2026-08-11"
        const timePart = v.split("T")[1]?.split(".")[0]; // "08:38:27"

        return (
          <div className="flex justify-center items-center gap-2">
            <span className="text-xs text-gray-500">
              {toPersianTimes(timePart || v)}
            </span>
            <span className="text-xs font-medium">
              {ToShamsiDate(datePart)}
            </span>
          </div>
        );
      },
    },
    {
      key: "amount",
      dataIndex: "amount",
      title: "مبلغ کل",
      width: 100,
      render: (v) => {
        if (!v && v !== 0) return "-";
        return (
          <span className="text-xs">
            {toPersianDigits(Number(v).toLocaleString("fa-IR"))}
          </span>
        );
      },
    },
    {
      key: "opportunityAccountName",
      dataIndex: "opportunityAccountName",
      title: "حساب",
      width: 180,
      render: (v) =>
        v ? (
          <span className="text-xs">{v}</span>
        ) : (
          <span className="text-xs">-</span>
        ),
    },
    {
      key: "employeeName",
      dataIndex: "employeeName",
      title: "کارمند",
      width: 120,
      render: (v) =>
        v ? (
          <span className="text-xs">{v}</span>
        ) : (
          <span className="text-xs">-</span>
        ),
    },
    {
      key: "",
      dataIndex: "",
      title: "عملیات",
      width: 20,
      render: (_v, r) => (
        <div className="flex items-center justify-center">
          <TooltipUI title="حذف" placement="top">
            <ICONS.Remove
              size={15}
              className="text-red-300 hover:text-red-500 cursor-pointer"
              onClick={() => {
                setSelectedOpportunityForDelete(r);
                setIsShowDeleteModal(true);
              }}
            />
          </TooltipUI>
        </div>
      ),
    },
  ];

  useEffect(() => {
    fetchStages();
  }, []);

  return (
    <div className="h-full">
      <MuiTable
        loading={isLoading}
        rowKey="id"
        columns={columns}
        selectedRow={selectedSalesOpportunity}
        data={
          Array.isArray(salesOpportunityList?.data?.list)
            ? salesOpportunityList?.data?.list
            : []
        }
        pageNumber={pageNumber}
        totalPages={salesOpportunityList?.data?.pagination.totalPages}
        totalCount={salesOpportunityList?.data?.pagination.totalCount}
        pageSize={pageSize}
        onClick={setSelectedSalesOpportunity}
        onPaginationLoad={(pn, ps) => {
          setPageNumber(pn + 1);
          setPageSize(ps);
        }}
      />

      {/* Delete Modal */}
      <DialogUI
        open={isShowDeleteModal}
        onClose={closeDeleteModal}
        title="حذف فرصت"
        maxWidth="sm"
        fullWidth
      >
        <div className="p-4">
          <p className="mb-4 text-center text-gray-700">
            آیا از حذف فرصت{" "}
            <span className="font-bold text-red-500">
              {selectedOpportunityForDelete?.title}
            </span>{" "}
            اطمینان دارید؟
          </p>
          <p className="mb-6 text-center text-sm text-gray-500">
            این عملیات غیرقابل بازگشت است.
          </p>

          <div className="flex justify-center gap-4">
            <SubmitButtons
              submitLabel="حذف"
              isShowCancelBtn
              onCancel={closeDeleteModal}
              onSubmit={deleteHandler}
              loading={isDeleting}
              disabled={isDeleting}
              submitColor="error"
            />
          </div>
        </div>
      </DialogUI>
    </div>
  );
};
