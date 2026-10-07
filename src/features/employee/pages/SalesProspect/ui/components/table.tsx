import MuiTable, { IColumn } from "@/shared/ui/table/muiTable";
import { useEffect, useState } from "react";
import { useSalesProspectCtx } from "../context/hooks";
import { IGetSalesProspectList } from "../../services/types";
import { useTabCtx } from "@/app/providers/tabProvider/hooks";
import {
  EmployeeRoutes,
  EmployeeRoutesLabel,
} from "@/app/routes/privateRoutes/employee/types";
import { ICONS } from "@/shared/constants/icons";
import { deleteSalesProps } from "../../services";
import { DialogUI } from "@/shared/ui/dialogUI";
import { SubmitButtons } from "@/shared/ui/submitButtons";
import toast from "@/shared/ui/toast";
import SendSmsModal from "./sendSmsModal";
import {
  toPersianTimes,
  ToShamsiDate,
} from "@/shared/lib/helper/dateTimeHelper";
import { PopoverCol } from "@/shared/ui/popoverCol";
import { TooltipUI } from "@/shared/ui/tooltipUI";

export const Table = () => {
  const {
    states: { salesProspectList, selectedSalesProspect, isLoading, actions },
    actions: {
      setPageNumber,
      setPageSize,
      setSelectedSalesProspect,
      setActions,
    },
    handlers: { getSalesProspectList },
  } = useSalesProspectCtx();

  const {
    handlers: { onNavigate },
  } = useTabCtx();

  const [isShowDeleteModal, setIsShowDeleteModal] = useState<boolean>(false);
  const [isDeleting, setIsDeleting] = useState<boolean>(false);

  useEffect(() => {
    getSalesProspectList({});
  }, []);

  const columns: IColumn<IGetSalesProspectList>[] = [
    {
      key: "createDate",
      dataIndex: "createDate",
      title: "تاریخ ایجاد",
      width: 120,
      render: (v) => {
        if (!v) return "-";

        const datePart = v.split("T")[0]; // "2026-08-11"
        const timePart = v.split("T")[1]?.split(".")[0]; // "08:38:27"

        return (
          <div className="flex justify-center items-center gap-2 text-xs">
            <span className="text-gray-500">
              {toPersianTimes(timePart || v)}
            </span>
            <span className="font-medium">{ToShamsiDate(datePart)}</span>
          </div>
        );
      },
    },
    {
      key: "targetFullName",
      dataIndex: "targetFullName",
      title: "نام کامل",
      width: 170,
      render: (v, r) => (
        <div className="flex gap-1 justify-center items-center">
          <span>{r.personPrefix?.label}</span>
          <PopoverCol title={v} maxLengthValue={25} className="text-xs" />
        </div>
      ),
    },
    {
      key: "title",
      dataIndex: "title",
      title: "عنوان",
      width: 250,
      render: (v, r) => (
        <button
          className="hover:underline cursor-pointer text-sm text-primary-dark"
          onClick={() => {
            onNavigate({
              title: `${EmployeeRoutesLabel[EmployeeRoutes.SalesProspectDetails]} ${r.targetFullName}`,
              path: `${EmployeeRoutes.SalesProspect}/details/${r.id}`,
            });
          }}
        >
          <PopoverCol title={v} maxLengthValue={45} className="text-xs" />
        </button>
      ),
    },
    {
      key: "cellPhoneNumber",
      dataIndex: "cellPhoneNumber",
      title: "تلفن همراه",
      width: 120,
      render: (v) =>
        v ? (
          <span className="text-xs">{v}</span>
        ) : (
          <span className="text-xs">-</span>
        ),
    },
    {
      key: "rank",
      dataIndex: "rank",
      title: "رتبه",
      width: 70,
      render: (v) =>
        v && typeof v === "object" && "label" in v ? (
          <div className={`flex justify-center items-center`}>
            <span
              className={`text-xs px-2 rounded-lg w-8 ${v.key === 0 ? "bg-blue-200 text-blue-500" : v.key === 1 ? "bg-orange-200 text-orange-500" : "bg-red-200 text-red-500"}`}
            >
              {v.label}
            </span>
          </div>
        ) : (
          <span className="text-xs">{v || "-"}</span>
        ),
    },
    {
      key: "source",
      dataIndex: "source",
      title: "منبع",
      width: 100,
      render: (v) =>
        v && typeof v === "object" && "label" in v ? (
          <span className="text-xs">{v.label}</span>
        ) : (
          <span className="text-xs">{v || "-"}</span>
        ),
    },
    {
      key: "employee",
      dataIndex: "employee",
      title: "کارمند",
      width: 150,
      render: (v) =>
        v && typeof v === "object" && "name" in v ? (
          <span className="text-xs">{v.name}</span>
        ) : (
          <span className="text-xs">{v || "-"}</span>
        ),
    },
    {
      key: "city",
      dataIndex: "city",
      title: "شهر",
      width: 100,
      render: (v) =>
        v ? (
          <span className="text-xs">{v}</span>
        ) : (
          <span className="text-xs">-</span>
        ),
    },
    {
      key: "converted",
      dataIndex: "converted",
      title: "فرصت فروش",
      width: 200,
      render: (v, r) => (
        <div className="w-full flex justify-center items-center">
          {v === true ? (
            <div
              className="w-full flex justify-center items-center gap-2 bg-green-200 rounded-md p-0.5"
              onClick={() => {
                onNavigate({
                  title: `${EmployeeRoutesLabel[EmployeeRoutes.SalesOpportunityDetails]}`,
                  path: `${EmployeeRoutes.SalesOpportunity}/details/${r.opportunityId}`,
                });
              }}
            >
              <PopoverCol
                title={r.title}
                maxLengthValue={40}
                className="text-xs"
              />
            </div>
          ) : (
            "-"
          )}
        </div>
      ),
    },
    {
      key: "",
      dataIndex: "",
      title: "عملیات",
      width: 30,
      render: (_, record) => (
        <TooltipUI placement="top" title="حذف">
          <div
            className="flex justify-center text-red-300 hover:text-red-500 cursor-pointer"
            onClick={() => {
              setSelectedSalesProspect(record);
              setIsShowDeleteModal(true);
            }}
          >
            <ICONS.Remove size={16} />
          </div>
        </TooltipUI>
      ),
    },
  ];

  const deleteHandler = async () => {
    if (!selectedSalesProspect?.id) return;

    setIsDeleting(true);
    try {
      const response = await deleteSalesProps(selectedSalesProspect.id);

      if (response?.message) {
        toast.success(response.message);
      } else {
        toast.success("سرنخ با موفقیت حذف شد");
      }

      setIsShowDeleteModal(false);
      setSelectedSalesProspect(null);
      await getSalesProspectList({ reset: true });
    } catch (err) {
      console.log("ERROR_IN_DELETE_SALES_PROSPECT", err);
    } finally {
      setIsDeleting(false);
    }
  };

  const closeDeleteModal = () => {
    setIsShowDeleteModal(false);
    setSelectedSalesProspect(null);
  };

  return (
    <div className="h-full">
      <MuiTable
        loading={isLoading}
        rowKey="id"
        columns={columns}
        selectedRow={selectedSalesProspect}
        data={
          Array.isArray(salesProspectList?.data?.list)
            ? salesProspectList?.data?.list
            : []
        }
        pageNumber={salesProspectList?.data?.pagination.pageNumber}
        totalPages={salesProspectList?.data?.pagination.totalPages}
        totalCount={salesProspectList?.data?.pagination.totalCount}
        pageSize={salesProspectList?.data?.pagination.pageSize}
        onClick={setSelectedSalesProspect}
        onPaginationLoad={(pn, ps) => {
          setPageNumber(pn + 1);
          setPageSize(ps);
        }}
      />

      {isShowDeleteModal && (
        <DialogUI
          open={isShowDeleteModal}
          onClose={closeDeleteModal}
          title="حذف سرنخ"
          maxWidth="sm"
          fullWidth
        >
          <div className="p-4">
            <p className="text-center text-gray-700 mb-4">
              آیا از حذف سرنخ{" "}
              <span className="font-bold text-red-500">
                {selectedSalesProspect?.targetFullName}
              </span>{" "}
              اطمینان دارید؟
            </p>
            <p className="text-center text-sm text-gray-500 mb-6">
              این عملیات غیرقابل بازگشت است.
            </p>

            <div className="flex justify-center gap-4">
              <SubmitButtons
                submitLabel="حذف"
                isShowCancelBtn={true}
                onCancel={closeDeleteModal}
                onSubmit={deleteHandler}
                loading={isDeleting}
                submitColor="error"
              />
            </div>
          </div>
        </DialogUI>
      )}

      {actions?.sendSms && (
        <SendSmsModal
          onClose={() => setActions((prev) => ({ ...prev, sendSms: false }))}
        />
      )}
    </div>
  );
};
