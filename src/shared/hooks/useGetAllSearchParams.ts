import { useSearchParams } from "react-router-dom";

export const useGetAllSearchParams = () => {
  const [searchParams] = useSearchParams();
  const params: { [key: string]: string } = {};

  for (const [key, value] of searchParams.entries()) {
    params[key] = value;
  }

  return params;
};
