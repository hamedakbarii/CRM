import { useEffect, useState } from "react";
import { getProductById } from "../../services";
import { useParams } from "react-router-dom";
import { toPersianDigits } from "@/shared/lib/helper/dateTimeHelper";

export default function ProductsAndServicesDetails() {
  const params = useParams();
  const id = params.ProductsAndServicesId;
  const [data, setData] = useState<any>();
  const [isLoading, setIsLoading] = useState<boolean>(false);

  const fetchData = async () => {
    setIsLoading(true);
    try {
      const response = await getProductById(Number(id));
      setData(response?.data);
      return response;
    } catch (err) {
      console.log(err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (id) {
      fetchData();
    }
  }, [params, id]);

  if (isLoading) {
    return <div className="p-4 max-w-4xl mx-auto">...Loading</div>;
  }

  if (!data) {
    return (
      <div className="flex items-center justify-center h-64">
        <p className="text-gray-500">اطلاعاتی یافت نشد</p>
      </div>
    );
  }

  const details = [
    { label: "نام دسته بندی", value: data?.categoryName || "-" },
    { label: "نوع", value: data?.type?.label || "-" },
    { label: "کد", value: toPersianDigits(data?.code) || "-" },
    { label: "مبلغ", value: toPersianDigits(data?.amount) || "۰" },
    {
      label: "مبلغ با تخفیف",
      value: toPersianDigits(data?.amountWithDiscount) || "۰",
    },
    { label: "مبلغ نهایی", value: toPersianDigits(data?.finalAmount) || "۰" },
    { label: "مالیات", value: data?.tax ? toPersianDigits(data?.tax) : "-" },
    { label: "توضیحات", value: data?.description || "-" },
  ];

  return (
    <div className="p-4 w-full mx-auto">
      {/* Header */}
      <div className="">
        <h1 className="text-xl font-semibold text-gray-800">
          جزئیات محصول و خدمت
        </h1>
        {data?.name && (
          <p className="text-sm text-gray-500 mt-1">{data.name}</p>
        )}
      </div>

      {/* Details Grid */}
      <div className="grid grid-cols-2 gap-x-8 gap-y-4 mt-10">
        {details.map((item, index) => (
          <div
            key={index}
            className={`flex items-center py-3 ${
              index % 2 === 0
                ? "border-b border-gray-100"
                : "border-b border-gray-100"
            }`}
          >
            <span className="text-sm text-gray-500 w-32 flex-shrink-0">
              {item.label}:
            </span>
            <span
              className={`text-sm font-medium ${
                item.label.includes("نهایی") || item.label.includes("مبلغ")
                  ? "text-blue-600"
                  : "text-gray-800"
              }`}
            >
              {item.value}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
