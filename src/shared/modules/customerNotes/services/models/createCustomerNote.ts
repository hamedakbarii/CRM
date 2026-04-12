

export interface ICreateCustomerNoteBody {
  employeeId: number;
  customerId: number;
  content: string;
  files?: {
    file: string;
    fileExtension: string;
    fileName: string;
  }[];
}
