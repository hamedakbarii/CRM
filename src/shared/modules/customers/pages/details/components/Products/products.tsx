import { Tab, Tabs, Box } from "@mui/material";
import { useEffect, useMemo, useState } from "react";
import ParsizTebProduct from "./parsizTebProduct";

interface ProductsProps {
  customer: any;
  refreshKey: any;
  onActivityChange: any;
}

export default function Products({
  customer,
  refreshKey,
  onActivityChange,
}: ProductsProps) {
  // states
  const [selectedTab, setSelectedTab] = useState(0);

  const tabs = [
    {
      id: 0,
      title: "ParsizTeb",
      isContractSupport: customer?.parsizTebProducts?.isContractSupport,
    },
    // {
    //   id: 1,
    //   title: "DrMeet",
    // },
    // {
    //   id: 2,
    //   title: "Automation",
    // },
    // {
    //   id: 3,
    //   title: "Accounting",
    // },
    // {
    //   id: 4,
    //   title: "Obak",
    // },
  ];

  const handleChange = (event: React.SyntheticEvent, newValue: number) => {
    console.log(event);

    setSelectedTab(newValue);
  };

  const normalizedCustomer = useMemo(() => {
    if (Array.isArray(customer?.parsizTebProducts)) {
      return customer.parsizTebProducts[0] ?? null;
    }

    return customer?.parsizTebProducts ?? null;
  }, [customer]);

  useEffect(() => {
    console.log("--customer:", customer);
  }, [customer]);

  return (
    <Box>
      <div className="flex justify-center items-center">
        <Tabs value={selectedTab} onChange={handleChange}>
          {tabs.map((tab) => (
            <div className="w-full bg-gray-50 rounded-lg flex justify-center items-center m-2 relative">
              <div className="w-32 justify-center items-center text-center">
                <Tab
                  key={tab.id}
                  label={
                    <div className="flex gap-1">
                      <div>{tab.title}</div>
                      <div>
                        <div>
                          {normalizedCustomer?.isContractSupport ? (
                            <div className="bg-green-500 w-3 h-3 rounded-full"></div>
                          ) : (
                            <div className="bg-red-500 w-3 h-3 rounded-full"></div>
                          )}
                        </div>
                      </div>
                    </div>
                  }
                  value={tab.id}
                />
              </div>
            </div>
          ))}
        </Tabs>
      </div>

      <div className="p-4">
        {selectedTab === 0 && (
          <ParsizTebProduct
            title="ParsizTeb"
            customer={customer}
            refreshKey={refreshKey}
            onActivityChange={onActivityChange}
          />
        )}

        {/* {selectedTab === 1 && (
          <ProductItem
            title="DrMeet"
            customer={customer}
            refreshKey={refreshKey}
            onActivityChange={onActivityChange}
          />
        )}

        {selectedTab === 2 && (
          <ProductItem
            title="Automation"
            customer={customer}
            refreshKey={refreshKey}
            onActivityChange={onActivityChange}
          />
        )} */}
      </div>
    </Box>
  );
}
