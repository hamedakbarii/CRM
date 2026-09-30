import http from "@/app/config/intereptor";

const getCustomerStatistics = async () => {
  const res = await http.get("dashboard/customer-statistics");
  return res.data;
};
const getInvoiceStatistics = async () => {
  const res = await http.get("dashboard/invoice-statistics");
  return res.data;
};
const getRevenueStatistics = async () => {
  const res = await http.get("dashboard/revenue-report");
  return res.data;
};

export { getCustomerStatistics, getInvoiceStatistics, getRevenueStatistics };
