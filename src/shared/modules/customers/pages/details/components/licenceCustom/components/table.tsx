import { useEffect, useState } from "react";
import { ToShamsiDate } from "@/shared/lib/helper/dateTimeHelper";
import MuiTable from "@/shared/ui/table/muiTable";
import { BadgeUI } from "@/shared/ui/badgeUI";
import { useCustomerLicenceCtx } from "../context/hooks";
import { PopoverCol } from "@/shared/ui/popoverCol";
import { IColumn } from "@/shared/ui/table/muiTable";
import { IGetLicensesResponse } from "../context/interface";
import { LicenseModulesModal } from "./moudulesModal"; // ایمپورت مودال

export const Table = () => {
  const {
    states: {
      isLoading,
      selectedLicense,
      pageNumber,
      pageSize,
      licensesList
    },
    actions: {
      setPageNumber,
      setPageSize,
      setSelectedLicense
    },
    handlers: { getLicensesList },
  } = useCustomerLicenceCtx();

  // استیت برای باز و بسته کردن مودال
  const [isModalOpen, setIsModalOpen] = useState(false);
  // استیت برای نگهداری لایسنس انتخاب شده برای نمایش در مودال
  const [modalLicense, setModalLicense] = useState<IGetLicensesResponse["list"][number] | null>(null);

  useEffect(() => {
    getLicensesList({});
  }, [pageNumber, pageSize]);

  // تابع باز کردن مودال
  const handleOpenModal = (license: IGetLicensesResponse["list"][number]) => {
    setModalLicense(license);
    setIsModalOpen(true);
  };

  // تابع بستن مودال
  const handleCloseModal = () => {
    setIsModalOpen(false);
    setModalLicense(null);
  };

  const columns: IColumn<IGetLicensesResponse["list"][number]>[] = [
    {
      key: "productName",
      dataIndex: "productName",
      title: "عنوان",
      width: 120,
      render: (v, r) => (
        <button
          type="button"
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            // باز کردن مودال به جای انتخاب ردیف
            handleOpenModal(r);
          }}
          className="hover:underline cursor-pointer text-blue-600 font-medium"
        >
          <PopoverCol title={v} maxLengthValue={50} />
        </button>
      ),
    },
    {
      key: "licenseKey",
      dataIndex: "licenseKey",
      title: "کلید لایسنس",
      width: 200,
      render: (v) => <PopoverCol title={v} maxLengthValue={20} />
    },
    {
      key: "expirationDate",
      dataIndex: "expirationDate",
      title: "تاریخ انقضا",
      width: 120,
      render: (v) => (v ? ToShamsiDate(v) : "نامحدود"),
    },
    {
      key: "isActive",
      dataIndex: "isActive",
      title: "وضعیت",
      width: 100,
      render: (v) => (
        <div className="flex justify-center">
          <BadgeUI
            label={v ? "فعال" : "غیرفعال"}
            varriant={v ? "success" : "error"}
          />
        </div>
      ),
    },
    {
      key: "modulesCount",
      dataIndex: "licenseKeyModules",
      title: "تعداد ماژول‌ها",
      width: 100,
      render: (modules) => (
        <div className="text-center">
          {modules?.length ?? 0}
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
        selectedRow={selectedLicense}
        data={licensesList?.list ?? []}
        pageNumber={licensesList?.pagination?.pageNumber ?? 1}
        totalPages={licensesList?.pagination?.totalPages ?? 1}
        totalCount={licensesList?.pagination?.totalCount ?? 0}
        pageSize={licensesList?.pagination?.pageSize ?? 10}
        onClick={setSelectedLicense}
        onPaginationLoad={(pn, ps) => {
          setPageNumber(pn + 1);
          setPageSize(ps);
        }}
      />
      
      {/* اضافه کردن کامپوننت مودال */}
      <LicenseModulesModal
        open={isModalOpen}
        onClose={handleCloseModal}
        license={modalLicense}
      />
    </div>
  );
};