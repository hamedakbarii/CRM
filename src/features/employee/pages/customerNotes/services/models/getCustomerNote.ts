interface IGetCustomerNoteResponse {
  customerNoteId: number;
  content: string;
  createdAt: string;
  employeeId: number;
  employeeFullName: string;
  customerId: number;
  customerFullName: string;
}

export { IGetCustomerNoteResponse };
