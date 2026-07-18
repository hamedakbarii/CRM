import { cn } from "@/shared/lib";
import { Card } from "@mui/material";
import { SoftwareStatusStage } from "../softwareStatusStage";
// import { useEffect } from "react";

interface productItemProps {
  title: string;
  customer: any;
  refreshKey: any;
  onActivityChange: any;
}

export default function ProductItem({ title, customer }: productItemProps) {
  // useEffect(() => {
  //   console.log("--cp", customer);
  // }, [customer]);

  return (
    <div className="bg-gray-100 p-4 rounded-lg">
      <h2>{title}</h2>

      <div>
        <p
          className={cn(
            "p-2 border border-gray-300 rounded-sm text-center text-lg font-semibold text-white",
            customer?.isContractSupport ? "bg-green-600" : "bg-rose-600",
          )}
        >
          {`استحقاق دریافت پشتیبانی: ${
            customer?.isContractSupport ? "دارد" : "ندارد"
          }`}
        </p>

        <Card title="وضعیت بهره برداری">
          <SoftwareStatusStage customer={customer} />
        </Card>
      </div>
    </div>
  );
}
