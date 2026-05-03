// features/admin/pages/supportAndContracts/ui/components/table.tsx
import { useEffect } from "react";
// import moment from "jalali-moment";
import { ToShamsiDate } from "@/shared/lib/helper/dateTimeHelper";
// import { deleteSupportContract } from "../../services";
// import toast from "@/shared/ui/toast";
import MuiTable from "@/shared/ui/table/muiTable";
import { BadgeUI } from "@/shared/ui/badgeUI";
import { useConfirm } from "@/app/providers/confirm/useConfirm"; // آنکامنت کردن
import { TooltipUI } from "@/shared/ui/tooltipUI";
import { ButtonUI } from "@/shared/ui/buttonUI";
import { ICONS } from "@/shared/constants/icons";
import { IColumn } from "@/shared/ui/table/muiTable";


import { useSupportContractsCtx } from "../context/hook";
import { EditSupportContractModal } from "./editCustomerContracts";
import { IContract } from "../../services/models/IContract";
import { toggleSupportAndContractStatus } from "../../services";
import toast from "@/shared/ui/toast";
import { truncate } from "lodash";
import { TableHeader } from "@/shared/ui/table/muiTable/TableHeader";

export const Table = () => {
  const {
    states: {
      isLoading,
      supportContractsList,
      supportContract,
      selectedSupportContract,
      pageNumber,
      pageSize,
      actions,
      orderBy,
      orderType
    },
    actions: {
      setPageNumber,
      setPageSize,
      setSelectedSupportContract,
      setSupportContract,
      setActions,
      setOrderBy,
      setOrderType
    },
    handlers: { getSupportContractsList, getSupportContractById },
  } = useSupportContractsCtx();

  const confirm = useConfirm();


  const handleToggleStatus = async (id: number, currentStatus: boolean) => {
    const newStatus = !currentStatus;
    const statusText = newStatus ? "تأیید شده" : "تأیید نشده";

    await confirm({
      description: `آیا از تغییر وضعیت این قرارداد به "${statusText}" مطمئنید؟`,
    }).then(async () => {
      const res = await toggleSupportAndContractStatus(id);
      if (!res) return;


      toast.success("وضعیت قرار داد پشتیبانی با موفقیت تغییر کرد");

      getSupportContractsList({});
      setSelectedSupportContract(null);
    }).catch(() => {

    });
  };

  // const convertToPersianDate = (dateString: string) => {
  //   if (!dateString) return "-";
  //   const momentDate = moment(dateString);
  //   if (!momentDate.isValid()) return "-";
  //   return momentDate.locale("fa").format("jYYYY/jMM/jDD");
  // };

  // const handleRemove = async (id: number) => {
  //   await confirm({
  //     description: "آیا از حذف این قرارداد مطمئنید؟",
  //   }).then(async () => {
  //     const res = await deleteSupportContract(id);
  //     if (!res) return;

  //     const { message } = res;
  //     toast.success(message);
  //     getSupportContractsList({});
  //     setSelectedSupportContract(null);
  //   });
  // };
  const handleCreateDateSort = (value?: string) => {

    setOrderBy("1")
    orderType === "asc" ? setOrderType("desc") : setOrderType("asc")
    getSupportContractsList({});

  };
  useEffect(() => {
    getSupportContractsList({});
  }, [pageNumber, pageSize]);

  // تعریف ستون‌ها با استفاده از تایپ IContract
  const columns: IColumn<IContract>[] = [
    // {
    //   key: "id",
    //   dataIndex: "id",
    //   title: "شناسه",
    //   width: 70,
    //   render: (v) => toPersianDigits(String(v)),
    // },
    {
      key: "createDate",
      dataIndex: "createDate",
      title: (
        <TableHeader
          title="تاریخ ایجاد"
          sortable={true}
          orderBy="createDate"
          handleOrder={handleCreateDateSort}
        />
      ),
      width: 120,
      render: (v: string) => ToShamsiDate(v),
    },
    {
      key: "contractName",
      dataIndex: "contractName",
      title: "نام قرارداد",
      width: 150,
    },
    {
      key: "customerFullName",
      dataIndex: "customerFullName",
      title: "نام مشتری",
      width: 120,
    },
    {
      key: "productName",
      dataIndex: "productName",
      title: "محصول",
      width: 100,
    },
    {
      key: "startDate",
      dataIndex: "startDate",
      title: "تاریخ شروع",
      width: 100,
      render: (v: string) => ToShamsiDate(v),
    },
    {
      key: "endDate",
      dataIndex: "endDate",
      title: "تاریخ پایان",
      width: 100,
      render: (v: string) => ToShamsiDate(v),
    },

    {
      key: "isActive",
      dataIndex: "isActive",
      title: "وضعیت فعالیت",
      width: 100,
      render: (v: boolean) => (
        <div className="flex justify-center">
          <BadgeUI
            label={v ? "فعال" : "غیرفعال"}
            varriant={v ? "success" : "error"}
          />
        </div>
      ),
    },
    {
      key: "status",
      dataIndex: "status",
      title: "وضعیت",
      width: 80,
      render: (v: boolean, record: IContract) => (
        <div
          className="flex justify-center cursor-pointer"
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            handleToggleStatus(record.id, v);
          }}
        >
          <BadgeUI
            label={v ? "تأیید شده" : "تأیید نشده"}
            varriant={v ? "success" : "warning"}
          />
        </div>
      ),
    },
    {
      key: "description",
      dataIndex: "description",
      title: "توضیحات",
      width: 50,
      render: (v: string | null) => {
        if (!v || v === "string") return "-";
        return truncate(v, { length: 30 });
      },
    },
    {
      key: "actions",
      dataIndex: "id",
      title: "عملیات",
      width: 100,
      render: (_, r: IContract) => (
        <div className="flex justify-center gap-2">
          <TooltipUI title="ویرایش">
            <ButtonUI
              disabled={false}
              className="!min-w-fit !p-1 !bg-transparent !border-none !shadow-none"
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                setSelectedSupportContract(r);
                setActions((prev) => ({
                  ...prev,
                  edit: true,
                }));
                console.log("row", r)
                getSupportContractById(r.id);
              }}
            >
              <ICONS.Edit className="text-sky-600 size-5 cursor-pointer" />
            </ButtonUI>
          </TooltipUI>
          {/* <TooltipUI title="حذف">
            <ButtonUI
              loading={false}
              className="!min-w-fit !p-1 !bg-transparent !border-none !shadow-none"
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                setSelectedSupportContract(r);
                handleRemove(r.id);
              }}
            >
              <ICONS.Remove className="text-rose-600 size-5 cursor-pointer" />
            </ButtonUI>
          </TooltipUI> */}
        </div>
      ),
    },
  ];

  return (
    <div className="h-full">
      <MuiTable
        loading={isLoading}
        rowKey="id"
        columns={columns}
        selectedRow={selectedSupportContract}
        data={supportContractsList?.list ?? []}
        pageNumber={supportContractsList?.pagination?.pageNumber}
        totalPages={supportContractsList?.pagination?.totalPages}
        totalCount={supportContractsList?.pagination?.totalCount}
        pageSize={supportContractsList?.pagination?.pageSize}
        onClick={setSelectedSupportContract}
        onPaginationLoad={(pn, ps) => {
          setPageNumber(pn + 1);
          setPageSize(ps);
        }}
      />

      {actions.edit && supportContract && (
        <EditSupportContractModal
          onClose={() => {
            setActions((prev) => ({
              ...prev,
              edit: false,
            }));
            setSelectedSupportContract(null);
            setSupportContract(null);
          }}
        />
      )}
    </div>
  );
};