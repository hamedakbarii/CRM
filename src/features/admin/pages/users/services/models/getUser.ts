interface IGetUserResponse {
  userId: number;
  name: string;
  email: string;
  userName: string;
  phoneNumber: string | null;
  createdAt: string;
  roles?: number[];
  picture: string;
  permissions: any;
}

export { IGetUserResponse };
