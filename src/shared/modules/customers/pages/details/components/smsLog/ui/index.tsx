import { cn } from "@/shared/lib";
import Action from "./components/action";
import { TasksProvider } from "@/shared/modules/tasks/ui/context";
import Table from "./components/table";
import { SmsLogProvider } from "./context";

export default function SmsLog({
  title,
  customer,
}: {
  title: string;
  customer: { id: number; name: string };
}) {
  return (
    <TasksProvider>
      <SmsLogProvider>
        <div className={cn("border border-gray-200 rounded-sm")}>
          <div className="flex items-center gap-2">
            <h1 className="p-3">{title}</h1>
            <Action />
          </div>

          <div className="p-2 h-5/6">
            <Table customer={customer} />
          </div>
        </div>
      </SmsLogProvider>
    </TasksProvider>
  );
}
