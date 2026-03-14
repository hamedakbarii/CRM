interface IGetCustomerNoteResponse {
  id: number;
  content: string;
  createdAt: string;
  employeeId: number;
  customerId: number;
  file?: {
    picture: string;
    pictureExtension: string;
  }[];
}

export { IGetCustomerNoteResponse };
