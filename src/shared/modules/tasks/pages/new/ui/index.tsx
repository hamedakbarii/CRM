import { Stack } from "@mui/material";
import Container from "@/shared/modules/container";
import CreateTaskForm from "./components/createTaskForm";

const NewTaskPage = () => {
  return (
    <Container className="overflow-hidden">
      <Stack className="h-[calc(100vh-150px)]">
        <CreateTaskForm />
      </Stack>
    </Container>
  );
};

export default NewTaskPage;
