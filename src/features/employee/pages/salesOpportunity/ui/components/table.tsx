import MuiTable, { IColumn } from "@/shared/ui/table/muiTable";
import { useTabCtx } from "@/app/providers/tabProvider/hooks";
import {
  EmployeeRoutes,
  EmployeeRoutesLabel,
} from "@/app/routes/privateRoutes/employee/types";
import { useSalesOpportunityCtx } from "../context/hooks";
import { useEffect } from "react";
import {
  toPersianDigits,
  ToShamsiDate,
} from "@/shared/lib/helper/dateTimeHelper";

export const Table = () => {
  const {
    states: { isLoading, selectedSalesOpportunity, salesOpportunityList },
    actions: { setPageNumber, setPageSize, setSelectedSalesOpportunity },
    handlers: { getAllSalesOpportunityAsync },
  } = useSalesOpportunityCtx();

  const {
    handlers: { onNavigate },
  } = useTabCtx();

  // const [isShowDeleteModal, setIsShowDeleteModal] = useState<boolean>(false);
  // const [isDeleting, setIsDeleting] = useState<boolean>(false);

  const columns: IColumn<any>[] = [
    // {
    //   key: "id",
    //   dataIndex: "id",
    //   title: "ردیف",
    //   width: 50,
    //   render: (v) => (v ? toPersianDigits(v) : "-"),
    // },
    {
      key: "title",
      dataIndex: "title",
      title: "عنوان",
      width: 150,
      render: (v, r) => (
        <button
          className="hover:underline cursor-pointer text-sm"
          onClick={() => {
            console.log(r);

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
      key: "employeeName",
      dataIndex: "employeeName",
      title: "نام کارمند",
      width: 50,
    },
    {
      key: "salesDate",
      dataIndex: "salesDate",
      title: "تاریخ فروش",
      width: 50,
      render: (v) => (v ? ToShamsiDate(v) : "-"),
    },
    {
      key: "salesProbability",
      dataIndex: "salesProbability",
      title: "احتمال فروش",
      width: 50,
      render: (v) => <span>{toPersianDigits(v)}%</span>,
    },
    {
      key: "amount",
      dataIndex: "amount",
      title: "مبلغ",
      width: 50,
      render: (v) => toPersianDigits(v),
    },
    {
      key: "opportunityAccountName",
      dataIndex: "opportunityAccountName",
      title: "حساب فرصت",
      width: 50,
    },
  ];

  // const deleteHandler = async () => {
  //   if (!selectedSalesProspect?.id) return;

  //   setIsDeleting(true);
  //   try {
  //     const response = await deleteSalesProps(selectedSalesProspect.id);

  //     if (response?.message) {
  //       toast.success(response.message);
  //     } else {
  //       toast.success("سرنخ با موفقیت حذف شد");
  //     }

  //     setIsShowDeleteModal(false);
  //     setSelectedSalesProspect(null);
  //     await getsalesOpportunityList({ reset: true });
  //   } catch (err) {
  //     console.log("ERROR_IN_DELETE_SALES_PROSPECT", err);
  //     toast.error("حذف سرنخ با خطا مواجه شد");
  //   } finally {
  //     setIsDeleting(false);
  //   }
  // };

  // const closeDeleteModal = () => {
  //   setIsShowDeleteModal(false);
  //   setSelectedSalesProspect(null);
  // };

  useEffect(() => {
    getAllSalesOpportunityAsync();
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
        pageNumber={salesOpportunityList?.data?.pagination.pageNumber}
        totalPages={salesOpportunityList?.data?.pagination.totalPages}
        totalCount={salesOpportunityList?.data?.pagination.totalCount}
        pageSize={salesOpportunityList?.data?.pagination.pageSize}
        onClick={setSelectedSalesOpportunity}
        onPaginationLoad={(pn, ps) => {
          setPageNumber(pn + 1);
          setPageSize(ps);
        }}
      />

      {/* {isShowDeleteModal && (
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
      )} */}
    </div>
  );
};
