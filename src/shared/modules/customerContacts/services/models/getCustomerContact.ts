export interface IGetCustomerContactResponse {
  id: number;
  fullName: string;
  email: string | null;
  phone: string;
  position: { key: number; label: string } | null;
  customerId: number;
  isPrimaryForSoftware: boolean;
  sendMessage: boolean;
  personPrefix: {
    label: string;
    key: number;
  };
}
