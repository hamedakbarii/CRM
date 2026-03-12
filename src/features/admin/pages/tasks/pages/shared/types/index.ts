import { IAutoCompleteUIOptions } from "@/shared/ui/autoCompleteUI";

interface ITaskFields {
  employee: IAutoCompleteUIOptions<string, number> | undefined;
  taskBoard: IAutoCompleteUIOptions<string, number> | undefined;
}

export { ITaskFields };
