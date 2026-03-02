import { Stack } from "@mui/material";

import Container from "@/shared/modules/container";
import SupportContracts from "@/shared/modules/supportContracts/ui";
import CustomerNotes from "@/shared/modules/customerNotes/ui";

import { CustomerProvider } from "./context";
import { Info } from "./components/info";
import { Card } from "./components/card";

const CustomerPage = () => {
  return (
    <Container className="overflow-y-auto">
      <CustomerProvider>
        <Stack className="w-full max-w-11/12 !mx-auto space-y-5">
          <Card title="اطلاعات مشتری">
            <Info />
          </Card>
          <Card accordion title="یادداشت‌ها">
            <CustomerNotes />
          </Card>
          <Card accordion title="قرارداد پشتیبانی">
            <SupportContracts />
          </Card>
        </Stack>
      </CustomerProvider>
    </Container>
  );
};

export default CustomerPage;
