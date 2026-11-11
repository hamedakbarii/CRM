import http from "@/app/config/intereptor";

const getFactorsList = async () => {
  const res = await http.get("V1/accounting_invoice/sale-factors");
  return res?.data;
};

const getPreFactorsList = async () => {
  const res = await http.get("V1/accounting_invoice/proforma-factors");
  return res?.data;
};

export { getFactorsList, getPreFactorsList };
