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
import { ToShamsiDate } from "@/shared/lib/helper/dateTimeHelper";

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
      render: (v) => ToShamsiDate(v),
    },
    {
      key: "targetFullName",
      dataIndex: "targetFullName",
      title: "نام کامل",
      width: 150,
    },
    {
      key: "title",
      dataIndex: "title",
      title: "عنوان",
      width: 150,
      render: (v, r) => (
        <button
          className="hover:underline cursor-pointer text-sm"
          onClick={() => {
            onNavigate({
              title: `${EmployeeRoutesLabel[EmployeeRoutes.SalesProspectDetails]} ${r.targetFullName}`,
              path: `${EmployeeRoutes.SalesProspect}/details/${r.id}`,
            });
          }}
        >
          {v}
        </button>
      ),
    },
    {
      key: "cellPhoneNumber",
      dataIndex: "cellPhoneNumber",
      title: "تلفن همراه",
      width: 150,
      render: (v) => (v ? v : "-"),
    },
    {
      key: "rank",
      dataIndex: "rank",
      title: "رتبه",
      width: 150,
      render: (v) =>
        v && typeof v === "object" && "label" in v ? v.label : v || "-",
    },
    {
      key: "source",
      dataIndex: "source",
      title: "منبع",
      width: 150,
      render: (v) =>
        v && typeof v === "object" && "label" in v ? v.label : v || "-",
    },
    {
      key: "employee",
      dataIndex: "employee",
      title: "کارمند",
      width: 150,
      render: (v) =>
        v && typeof v === "object" && "name" in v ? v.name : v || "-",
    },
    {
      key: "city",
      dataIndex: "city",
      title: "شهر",
      width: 150,
      render: (v) => (v ? v : "-"),
    },
    // {
    //   key: "targetCompany",
    //   dataIndex: "targetCompany",
    //   title: "شرکت هدف",
    //   width: 150,
    //   render: (v) => (v ? v : "-"),
    // },
    // {
    //   key: "salesProspectsStatus",
    //   dataIndex: "salesProspectsStatus",
    //   title: "وضعیت سرنخ",
    //   width: 150,
    //   render: (v) => v?.label || "-",
    // },
    {
      key: "converted",
      dataIndex: "converted",
      title: "فرصت فروش",
      width: 200,
      render: (v, r) => (
        <div className="w-full flex justify-center items-center">
          {v === true ? (
            <div className="w-full flex justify-center items-center gap-2 bg-green-200 rounded-md p-0.5">
              {/* <span>تبدیل به فرصت فروش شده</span> */}
              <span>({r.targetFullName})</span>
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
      width: 150,
      render: (_, record) => (
        <div
          className="flex justify-center text-gray-500 transition-all duration-300 hover:text-red-500 cursor-pointer"
          onClick={() => {
            setSelectedSalesProspect(record);
            setIsShowDeleteModal(true);
          }}
        >
          <ICONS.Remove size={16} />
        </div>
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
      toast.error("حذف سرنخ با خطا مواجه شد");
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
