interface IGetTaskResponse {
  id: number;
  title: string;
  description: string;
  priority: number;
  taskStatus: number;
  taskBoardId: number;
  taskBoardName: string;
  createDate: string;
  dueDate: string;
}

export { IGetTaskResponse };
