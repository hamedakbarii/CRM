import { Stack } from "@mui/material";

import Container from "@/shared/modules/container";
// import { Breadcrumb } from "@/shared/ui/breadCrumb";

import CreateTaskForm from "./components/createTaskForm";

// import {
//   AdminRoutes,
//   AdminRoutesLabel,
// } from "@/app/routes/privateRoutes/admin/types";

const NewTaskPage = () => {
  return (
    <Container className="overflow-hidden">
      {/* <Breadcrumb
        prevRoutes={[
          {
            title: AdminRoutesLabel[AdminRoutes.Home],
            path: AdminRoutes.Home,
          },
          {
            title: AdminRoutesLabel[AdminRoutes.Tasks],
            path: AdminRoutes.Tasks,
          },
        ]}
        currentRoute={AdminRoutesLabel[AdminRoutes.NewTask]}
      /> */}
      <Stack className="h-[calc(100vh-150px)]">
        <CreateTaskForm />
      </Stack>
    </Container>
  );
};

export default NewTaskPage;
