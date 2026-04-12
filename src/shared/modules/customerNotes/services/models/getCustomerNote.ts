interface IGetCustomerNoteResponse {
  id: number;
  content: string;
  createdAt: string;
  employeeId: number;
  customerId: number;
  files?: {
    fileExtenction: any;
    file: any;
    id: number;
    fileName: string;
    createDate: string;
  }[];
}

export { IGetCustomerNoteResponse };
