export interface ICreateTaskBoardBody {
  name: string;
  description: string;
  productIds?: number[];
  taskLabelIds?: number[];
}
