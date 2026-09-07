export interface ICreateCustomerNoteBody {
  employeeId: number;
  htmlContent?: string;
  content?: string;
  files?: {
    file: string;
    fileExtension: string;
    fileName: string;
  }[];
}
