interface IChecklistItem {
  id: number;
  title: string;
  section: "FrontEnd" | "BackEnd" | "DevOps";
}

interface IGetChecklistResponse {
  frontEndCheckList: IChecklistItem[];
  backEndCheckList: IChecklistItem[];
  devOpsCheckList: IChecklistItem[];
}

export { IChecklistItem, IGetChecklistResponse };
