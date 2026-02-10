import type { ReactNode } from 'react';

export interface CrudColumn {
  key: string;
  label: string;
  type?: "text" | "status" | "date" | "number";
  render?: (row: any) => ReactNode;
  sortable?: boolean;
  searchable?: boolean;
}
