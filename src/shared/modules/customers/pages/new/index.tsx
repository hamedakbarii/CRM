import { Stack } from "@mui/material";

import Container from "@/shared/modules/container";
import { Breadcrumb } from "@/shared/ui/breadCrumb";

import { CreateCustomerForm } from "./components/createCustomerForm";

import {
  AdminRoutes,
  AdminRoutesLabel,
} from "@/app/routes/privateRoutes/admin/types";

const NewCustomerPage = () => {
  return (
    <Container>
      <Breadcrumb
        prevRoutes={[
          {
            title: AdminRoutesLabel[AdminRoutes.Home],
            path: AdminRoutes.Home,
          },
          {
            title: AdminRoutesLabel[AdminRoutes.Customers],
            path: AdminRoutes.Customers,
          },
        ]}
        currentRoute={AdminRoutesLabel[AdminRoutes.NewCustomer]}
      />
      <Stack className="h-[calc(100vh-140px)] overflow-y-auto relative">
        <CreateCustomerForm />
      </Stack>
    </Container>
  );
};

export default NewCustomerPage;
