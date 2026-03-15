interface IGetCustomerNoteResponse {
  id: number;
  content: string;
  createdAt: string;
  employeeId: number;
  customerId: number;
  files?: {
    id: number;
    filePath: string;
    fileName: string;
    createDate: string;
  }[];
}

export { IGetCustomerNoteResponse };
