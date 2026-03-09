import { Stack } from "@mui/material";

import { useAppSelector } from "@/app/store/hooks/useAppSelector";
import Container from "@/shared/modules/container";
import SupportContracts from "@/shared/modules/supportContracts/ui";
import CustomerNotes from "@/shared/modules/customerNotes/ui";
import CustomerActivities from "@/shared/modules/customerActivities/ui";
import { DialogUI } from "@/shared/ui/dialogUI";

import { useCustomersCtx } from "../../context/hooks";
import { Info } from "./components/info";
import { Card } from "./components/card";
import { SoftwareStatusStage } from "./components/softwareStatusStage";
import CustomerContacts from "@/shared/modules/customerContacts/ui";

interface CustomerDetailsProps {
  onClose: () => void;
}

const CustomerDetails = ({ onClose }: CustomerDetailsProps) => {
  const {
    states: { customer },
  } = useCustomersCtx();
  const { userInfo } = useAppSelector((s) => s.user);

  if (!customer) return null;

  const handleClose = () => {
    onClose();
  };

  return (
    <DialogUI
      open
      title={`اطلاعات مشتری ${customer.name}`}
      onClose={handleClose}
      fullScreen
    >
      <Container className="overflow-y-auto">
        <Stack className="w-full max-w-11/12 !mx-auto space-y-5">
          <Card title="اطلاعات مشتری">
            <Info />
          </Card>
          <Card title="وضعیت بهره برداری">
            <SoftwareStatusStage />
          </Card>
          <Card accordion title="مخاطبین">
            <CustomerContacts customerId={customer.customerId} />
          </Card>
          <Card accordion title="یادداشت‌ها">
            <CustomerNotes
              customerInfo={
                customer
                  ? {
                      id: Number(customer.customerId),
                      name: customer.userName,
                      picture: customer.picture ?? null,
                    }
                  : undefined
              }
              employeeId={
                userInfo?.employeeId ? userInfo.employeeId : undefined
              }
            />
          </Card>
          <Card accordion title="قرارداد پشتیبانی">
            <SupportContracts customerId={customer.customerId} />
          </Card>
          <Card accordion title="فعالیت مشتری">
            <CustomerActivities customerId={Number(customer.customerId)} />
          </Card>
        </Stack>
      </Container>
    </DialogUI>
  );
};

export default CustomerDetails;
