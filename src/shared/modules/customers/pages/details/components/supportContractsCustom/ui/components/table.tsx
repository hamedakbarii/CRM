import { useEffect } from "react";

import { ToShamsiDate } from "@/shared/lib/helper/dateTimeHelper";
// import { deleteSupportContract } from "@/shared/modules/supportContracts/services";

import MuiTable from "@/shared/ui/table/muiTable";
import { BadgeUI } from "@/shared/ui/badgeUI";
// import { useConfirm } from "@/app/providers/confirm/useConfirm";
// import toast from "@/shared/ui/toast";
import { TooltipUI } from "@/shared/ui/tooltipUI";
import { ButtonUI } from "@/shared/ui/buttonUI";

import { useSupportContractsCtx } from "../context/hooks";
import { EditSupportContract } from "./editSupportContract";

import { IColumn } from "@/shared/ui/table/muiTable";
import { IGetSupportContractsResponse } from "@/shared/modules/supportContracts/services/models/getSupportContracts";
import { ICONS } from "@/shared/constants/icons";
import { PopoverCol } from "@/shared/ui/popoverCol";

export const Table = () => {
  const {
    states: {
      isLoading,
      supportContractsList,
      selectedSupportContract,
      pageNumber,
      pageSize,
      actions,
      supportContract,
    },
    actions: {
      setPageNumber,
      setPageSize,
      setSelectedSupportContract,
      setActions,
      setSupportContract,
    },
    handlers: { getSupportContractsList, getSupportContractById },
  } = useSupportContractsCtx();

  useEffect(() => {
    getSupportContractsList({});
  }, [pageNumber, pageSize]);

  const columns: IColumn<IGetSupportContractsResponse["list"][number]>[] = [
    {
      key: "productName",
      dataIndex: "productName",
      title: "محصول",
      width: 125,
      render: (v) => (
        <PopoverCol title={v} maxLengthValue={40} className="text-xs" />
      ),
    },
    {
      key: "startDate",
      dataIndex: "startDate",
      title: "بازه قرارداد",
      // render: (v, r) => `${ToShamsiDate(v)} - ${ToShamsiDate(r.endDate)}`,
      render: (v, r) => (
        <div className="text-xs">
          {ToShamsiDate(v)} - {ToShamsiDate(r.endDate)}
        </div>
      ),
      width: 175,
    },
    {
      key: "isActive",
      dataIndex: "isActive",
      title: "وضعیت",
      width: 120,
      render: (v: boolean) => (
        <div className="flex justify-center">
          <BadgeUI
            className="p-0.5 text-xs"
            label={v ? "فعال" : "غیرفعال"}
            varriant={v ? "success" : "error"}
          />
        </div>
      ),
    },
    {
      key: "id",
      dataIndex: "id",
      title: "عملیات",
      width: 120,
      render: (_, r) => (
        <div className="flex justify-center gap-2">
          <TooltipUI title="ویرایش">
            <ButtonUI
              disabled={false}
              className="!min-w-fit !p-1 !bg-transparent !border-none !shadow-none group"
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();

                setSelectedSupportContract(r);
                setActions((prev) => ({
                  ...prev,
                  edit: true,
                }));
                getSupportContractById(r.id);
              }}
            >
              <ICONS.Edit className="text-sky-300 size-4 cursor-pointer group-hover:text-sky-600" />
            </ButtonUI>
          </TooltipUI>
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
        pageNumber={supportContractsList?.pagination.pageNumber}
        totalPages={supportContractsList?.pagination.totalPages}
        totalCount={supportContractsList?.pagination.totalCount}
        pageSize={supportContractsList?.pagination.pageSize}
        onClick={setSelectedSupportContract}
        onPaginationLoad={(pn, ps) => {
          setPageNumber(pn + 1);
          setPageSize(ps);
        }}
      />

      {actions.edit && supportContract && (
        <EditSupportContract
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
