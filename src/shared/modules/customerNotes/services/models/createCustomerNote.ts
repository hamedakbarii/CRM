export interface ICreateCustomerNoteBody {
  employeeId: number;
  content: string;
  files?: {
    file: string;
    fileExtension: string;
    fileName: string;
  }[];
}
