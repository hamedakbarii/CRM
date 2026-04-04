// src/shared/modules/invoices/components/table/index.tsx

import { useEffect } from "react";
import { ToShamsiDate } from "@/shared/lib/helper/dateTimeHelper";
import MuiTable from "@/shared/ui/table/muiTable";

import { useCustomerLicenceCtx } from "../context/hooks";
import { PopoverCol } from "@/shared/ui/popoverCol";
import { IColumn } from "@/shared/ui/table/muiTable";
import {  InvoiceItem } from "@/shared/modules/customers/services/models/getCustomerInvoices";
// import { InvoiceItemsModal } from "./itemsModal"; // ایمپورت مودال

export const Table = () => {
  const {
    states: { isLoading, selectedInvoice, pageNumber, pageSize, invoicesList },
    actions: { setPageNumber, setPageSize, setSelectedInvoice },
    handlers: { getInvoicesList },
  } = useCustomerLicenceCtx();

  // استیت برای باز و بسته کردن مودال
//   const [isModalOpen, setIsModalOpen] = useState(false);

//   // استیت برای نگهداری فاکتور انتخاب شده برای نمایش در مودال
//   const [modalInvoice, setModalInvoice] = useState<InvoiceItem | null>(null);

  useEffect(() => {
    getInvoicesList({});
  }, [pageNumber, pageSize]);

  // تابع باز کردن مودال
//   const handleOpenModal = (invoice: InvoiceItem) => {
//     setModalInvoice(invoice);
//     setIsModalOpen(true);
//   };

  // تابع بستن مودال
//   const handleCloseModal = () => {
//     setIsModalOpen(false);
//     setModalInvoice(null);
//   };

  const columns: IColumn<InvoiceItem>[] = [
    {
      key: "invoiceNumber",
      dataIndex: "invoiceNumber",
      title: "شماره فاکتور",
      width: 120,
      render: (v) => (
        <button
          type="button"
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
           
          }}
          className="hover:underline cursor-pointer text-blue-600 font-medium"
        >
          <PopoverCol title={v} maxLengthValue={50} />
        </button>
      ),
    },
    {
      key: "date",
      dataIndex: "date",
      title: "تاریخ",
      width: 120,
      render: (v) => (v ? ToShamsiDate(v) : "-"),
    },
    {
      key: "payAmount",
      dataIndex: "payAmount",
      title: "مبلغ",
      width: 150,
      render: (v) => (
        <div className="text-left font-mono">
          {v?.toLocaleString("fa-IR") ?? 0}
        </div>
      ),
    },
    {
      key: "customerName",
      dataIndex: "customerName",
      title: "نام مشتری",
      width: 150,
      render: (v) => <PopoverCol title={v} maxLengthValue={30} />,
    },
    {
      key: "itemsCount",
      dataIndex: "items",
      title: "تعداد آیتم‌ها",
      width: 100,
      render: (items) => <div className="text-center">{items?.length ?? 0}</div>,
    },
  ];

  return (
    <div className="h-full">
      <MuiTable
        loading={isLoading}
        rowKey="id"
        columns={columns}
        selectedRow={selectedInvoice}
        data={invoicesList?.items ?? []}
        pageNumber={invoicesList?.pagination?.pageNumber ?? 1}
        totalPages={invoicesList?.pagination?.totalPages ?? 1}
        totalCount={invoicesList?.pagination?.totalCount ?? 0}
        pageSize={invoicesList?.pagination?.pageSize ?? 10}
        onClick={setSelectedInvoice}
        onPaginationLoad={(pn, ps) => {
          setPageNumber(pn + 1);
          setPageSize(ps);
        }}
      />
      {/* اضافه کردن کامپوننت مودال */}
      {/* <InvoiceItemsModal
        open={isModalOpen}
        onClose={handleCloseModal}
        invoice={modalInvoice}
      /> */}
    </div>
  );
};