import MuiTable, { IColumn } from "@/shared/ui/table/muiTable";

export default function Table() {
  const columns: IColumn<any>[] = [
    {
      key: "materialName",
      dataIndex: "materialName",
      title: "نام کالا",
      width: 150,
    },
    {
      key: "mainUnitTypeName",
      dataIndex: "mainUnitTypeName",
      title: "نوع کالا",
      width: 150,
    },
    {
      key: "subUnitTypeName",
      dataIndex: "subUnitTypeName",
      title: "نوع زیر مجموعه کالا",
      width: 150,
    },
  ];

  return (
    <div>
      <MuiTable columns={columns} data={[]} rowKey={""} onClick={() => {}} />
    </div>
  );
}
