import { Stack } from "@mui/material";
import Container from "@/shared/modules/container";
import { CreateCustomerForm } from "./components/createCustomerForm";

const NewCustomerPage = () => {
  return (
    <Container>
      <Stack className="h-[calc(100vh-150px)] overflow-y-auto relative p-2">
        <CreateCustomerForm />
      </Stack>
    </Container>
  );
};

export default NewCustomerPage;
