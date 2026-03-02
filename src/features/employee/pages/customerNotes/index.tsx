import { Breadcrumb } from "@/shared/ui/breadCrumb";
import Container from "@/shared/modules/container";
import CustomerNotes from "@/shared/modules/customerNotes/ui";
import { useAppSelector } from "@/app/store/hooks/useAppSelector";

const CustomerNotesPage = () => {
  const { userInfo } = useAppSelector((s) => s.user);
  return (
    <Container>
      <Breadcrumb
        prevRoutes={[{ title: "داشبورد", path: "/" }]}
        currentRoute="یادداشت مشتری"
      />

      <CustomerNotes
        employeeId={userInfo?.employeeId ?? undefined}
        withFilter
      />
    </Container>
  );
};

export default CustomerNotesPage;
