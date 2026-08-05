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
      const data = await getProductById(Number(id));
      setData(data?.data);
      setIsLoading(false);
      return data;
    } catch (err) {
      console.log(err);
    }
  };

  useEffect(() => {
    if (id) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      fetchData();
    }
  }, [params]);

  useEffect(() => {
    console.log("--data", data);
  }, [data]);

  if (isLoading) {
    <div>
      <p>Loading...</p>;
    </div>;
    return;
  }

  return (
    <div className="p-2">
      <div className="flex items-center gap-2">
        <p>جزئیات محصول و خدمت</p>
        <span>({data?.name})</span>
      </div>

      <div className="grid grid-cols-2 gap-10 border border-gray-300 rounded-lg p-10 mt-10">
        <p>نام دسته بندی: {data?.categoryName ? data?.categoryName : "-"}</p>
        <p>نوع: {data?.type?.label}</p>
        <p>مبلغ: {toPersianDigits(data?.amount)}</p>
        <p>مبلغ با تخفیف: {toPersianDigits(data?.amountWithDiscount)}</p>
        <p>مبلغ نهایی: {toPersianDigits(data?.finalAmount)}</p>
        <p>کد: {toPersianDigits(data?.code)}</p>
        <p>مالیات: {toPersianDigits(data?.tax ? data?.tax : "-")}</p>
        <p>توضیحات: {data?.description}</p>
      </div>
    </div>
  );
}
