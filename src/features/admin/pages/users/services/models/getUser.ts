interface IGetUserResponse {
  userId: number;
  name: string;
  email: string;
  phoneNumber: string | null;
  createdAt: string;
}

export { IGetUserResponse };
