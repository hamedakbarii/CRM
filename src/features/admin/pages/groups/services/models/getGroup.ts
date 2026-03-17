interface IGetGroupResponse {
  id: number;
  name: string;
  description: string;
  status: boolean;
  users: {
    id: number;
    name: string;
  }[];
}

export { IGetGroupResponse };
