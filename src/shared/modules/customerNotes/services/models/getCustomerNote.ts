interface IGetCustomerNoteResponse {
  id: number;
  content: string;
  createdAt: string;
  employeeId: number;
  customerId: number;
}

export { IGetCustomerNoteResponse };
