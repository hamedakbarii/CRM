import { IAutoCompleteUIOptions } from "@/shared/ui/autoCompleteUI";
import { TaskTypes } from "@/shared/constants/enums/taskType";

interface ITaskFields {
  employee: IAutoCompleteUIOptions<string, number> | undefined;
  taskBoard: IAutoCompleteUIOptions<string, number> | undefined;
  taskType: TaskTypes | undefined;
  taskLabels: IAutoCompleteUIOptions<string, number>[] | undefined;
}

export { ITaskFields };