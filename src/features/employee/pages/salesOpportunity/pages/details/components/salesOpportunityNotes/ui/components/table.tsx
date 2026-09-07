import {
  toPersianTimes,
  ToShamsiDate,
} from "@/shared/lib/helper/dateTimeHelper";

import toast from "@/shared/ui/toast";
import MuiTable from "@/shared/ui/table/muiTable";
import { useConfirm } from "@/app/providers/confirm/useConfirm";

import { IColumn } from "@/shared/ui/table/muiTable";
import { TooltipUI } from "@/shared/ui/tooltipUI";
import { ButtonUI } from "@/shared/ui/buttonUI";
import { ICONS } from "@/shared/constants/icons";
import { BadgeUI } from "@/shared/ui/badgeUI";
import { useSalesOpportunityNotesCtx } from "../context/hooks";
import { deleteOpportunityNote } from "../../services";
import EditNoteModal from "./editOpportunityNoteModal";
import MentionContent from "@/shared/ui/mentionContent";

export const Table = ({
  data,
  salesOpportunityId,
}: {
  data: any;
  salesOpportunityId: number;
}) => {
  const {
    states: { selectedNote, edit },
    actions: { setSelectedNote, setEdit },
    handlers: { getOpportunityNotesList },
  } = useSalesOpportunityNotesCtx();

  const confirm = useConfirm();

  const handleRemove = async (noteId: number) => {
    await confirm({
      description: "آیا از حذف این یادداشت مطمئنید؟",
    }).then(async () => {
      const res = await deleteOpportunityNote(noteId);
      if (!res) return;

      const { data } = res;
      toast.success(data);
      setSelectedNote(null);
      await getOpportunityNotesList(salesOpportunityId);
    });
  };

  const columns: IColumn<any["list"][number]>[] = [
    {
      key: "createDate",
      dataIndex: "createDate",
      title: "تاریخ ایجاد",
      render: (v, r) => (
        <div className="flex gap-2 justify-center items-center">
          <span>{toPersianTimes(r.creteTime)}</span>
          <span>{ToShamsiDate(v)}</span>
        </div>
      ),
    },
    {
      key: "content",
      dataIndex: "content",
      title: "متن",
      render: (v, r) => (
        <button
          type="button"
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();

            setSelectedNote(r);
            setEdit(true);
          }}
          className="hover:underline cursor-pointer text-primary-dark"
        >
          <MentionContent
            html={v}
            className="block max-w-full overflow-hidden text-ellipsis whitespace-nowrap text-right"
          />
        </button>
      ),
    },
    {
      key: "employeeFullName",
      dataIndex: "employeeFullName",
      title: "نام کارمند",
    },
    {
      key: "updateDate",
      dataIndex: "updateDate",
      title: "تاریخ ویرایش",
      width: 150,
      render: (v, r) => (
        <div className="flex gap-2 justify-center items-center">
          <span>{toPersianTimes(r.updateTime)}</span>
          <span>{ToShamsiDate(v)}</span>
        </div>
      ),
    },
    {
      key: "haveFiles",
      dataIndex: "haveFiles",
      title: "پیوست",
      width: 70,
      render: (v: boolean) => (
        <div className="flex justify-center">
          <BadgeUI
            label={v ? "دارد" : "ندارد"}
            varriant={v ? "success" : "inherit"}
          />
        </div>
      ),
    },
    {
      key: "id",
      dataIndex: "id",
      title: "عملیات",
      render: (_, r) => (
        <div className="flex justify-center gap-2">
          {/* <TooltipUI title="ویرایش">
            <ButtonUI
              disabled={false}
              className="!min-w-fit !p-1 !bg-transparent !border-none !shadow-none"
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();

                setSelectedNote(r);
                setEdit(true);
              }}
            >
              <ICONS.Edit className="text-sky-600 size-4 cursor-pointer" />
            </ButtonUI>
          </TooltipUI> */}
          <TooltipUI title="حذف">
            <ButtonUI
              loading={false}
              className="!min-w-fit !p-1 !bg-transparent !border-none !shadow-none"
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();

                setSelectedNote(r);
                handleRemove(r.id);
              }}
            >
              <ICONS.Remove className="text-rose-600 size-4 cursor-pointer" />
            </ButtonUI>
          </TooltipUI>
        </div>
      ),
    },
  ];

  return (
    <div className="min-w-0">
      <MuiTable
        // loading={isLoading}
        rowKey="id"
        columns={columns}
        selectedRow={selectedNote ?? null}
        data={data?.list ?? []}
        boxProps={{ className: "!h-auto !min-h-0 !overflow-visible" }}
        tableContainerProps={{
          className: "!relative !w-full !mb-0 !overflow-visible",
        }}
        // pageNumber={customerNotesList?.pagination.pageNumber}
        // totalPages={customerNotesList?.pagination.totalPages}
        // totalCount={customerNotesList?.pagination.totalCount}
        // pageSize={customerNotesList?.pagination.pageSize}
        onClick={setSelectedNote}
        // onPaginationLoad={(pn, ps) => {
        //   setPageNumber(pn + 1);
        //   setPageSize(ps);
        // }}
      />
      {edit && <EditNoteModal salesOpportunityId={salesOpportunityId} />}
    </div>
  );
};
