interface IGetTaskBoardResponse {
  id: number;
  name: string;
  description: string;
  createDate: string;
  products: {
    id: number;
    name: string;
  }[];
  taskLabels: {
    id: number;
    name: string;
  }[];
}

export { IGetTaskBoardResponse };
