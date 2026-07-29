import { useEffect, useState } from "react";
import { getProductById } from "../../services";
import { useParams } from "react-router-dom";

export default function ProductsAndServicesDetails() {
  const params = useParams();
  const id = params.id;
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

  if (isLoading) {
    return <p>Loading...</p>;
  }

  return (
    <div className="p-2">
      <div className="flex items-center gap-2">
        <p>جزئیات محصول و خدمت</p>
        <span>({data?.name})</span>
      </div>

      <div></div>
    </div>
  );
}
