"use client";

import { useState } from "react";

import {
  Radio,
  RadioGroup,
  FormControlLabel,
  FormControl,
} from "@mui/material";

import PreInvoiceTable from "./components/preInvoiceTable";
import InvoiceTable from "./components/invoiceTable";

export default function FactorsPage() {
  const [selectedType, setSelectedType] = useState("proforma");

  return (
    <div className="w-full h-full flex flex-col gap-4">
      {/* Radio Buttons */}
      <div className="w-full flex items-center justify-start bg-white rounded-lg p-3 shadow-sm">
        <FormControl>
          <RadioGroup
            row
            value={selectedType}
            onChange={(e) => setSelectedType(e.target.value)}
          >
            <FormControlLabel
              value="proforma"
              control={<Radio />}
              label="پیش فاکتور"
            />
            <FormControlLabel
              value="invoice"
              control={<Radio />}
              label="فاکتور"
            />
          </RadioGroup>
        </FormControl>
      </div>

      {/* Tables */}
      <div className="w-full flex-1 min-h-0">
        {selectedType === "invoice" ? <InvoiceTable /> : <PreInvoiceTable />}
      </div>
    </div>
  );
}
