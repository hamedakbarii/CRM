import MuiTable, { IColumn } from "@/shared/ui/table/muiTable";

export const Table = ({ data }: any) => {
  const columns: IColumn<any["list"][number]>[] = [
    {
      key: "employeeFullName",
      dataIndex: "employeeFullName",
      title: "نام کارمند",
    },
  ];

  return (
    <div className="h-full">
      <MuiTable
        // loading={isLoading}
        rowKey="customerNoteId"
        columns={columns}
        // selectedRow={selectedCustomerNote}
        data={data ?? []}
        // pageNumber={salesProspectActivitiesList?.pagination.pageNumber}
        // totalPages={salesProspectActivitiesList?.pagination.totalPages}
        // totalCount={salesProspectActivitiesList?.pagination.totalCount}
        // pageSize={salesProspectActivitiesList?.pagination.pageSize}
        // onClick={setSelectedCustomerNote}
        // onPaginationLoad={(pn, ps) => {
        //   setPageNumber(pn + 1);
        //   setPageSize(ps);
        // }}
      />
    </div>
  );
};
