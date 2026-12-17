export interface INote {
  id: number;
  title: string;
  updateDate: string;
}

export interface INoteSection {
  id: number;
  title: string;
}

export interface INotePage {
  id: number;
  title: string;
}

export interface INoteContentListItem {
  id: number;
  title: string;
}

export interface INoteContent {
  id: number;
  title: string;
  content: string;
}

export interface IPagedList<T> {
  list: T[];
  pagination: {
    totalCount: number;
    totalPages: number;
    pageNumber: number | null;
    pageSize: number | null;
  };
  extraData?: unknown;
}

export interface IListParams {
  title?: string;
  pageNumber?: number;
  pageSize?: number;
}
