import { Stack } from "@mui/material";
import { useAppSelector } from "@/app/store/hooks/useAppSelector";
import Container from "@/shared/modules/container";
import CustomerNotes from "@/shared/modules/customerNotes/ui";

const CustomerNotesPage = () => {
  const { userInfo } = useAppSelector((s) => s.user);
  return (
    <Container className="h-screen overflow-auto">
      <Stack className="h-[calc(100vh-150px)]">
        <CustomerNotes
          employeeId={userInfo?.employeeId ?? undefined}
          withFilter
        />
      </Stack>
    </Container>
  );
};

export default CustomerNotesPage;
