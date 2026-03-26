export interface ListViewLeaf {
  id: string;
  label: string;
}

export interface ListViewStem {
  id: string;
  label: string;
  children: (ListViewStem | ListViewLeaf)[];
}

export type ListViewNode = ListViewStem | ListViewLeaf;

export function isStem(node: ListViewNode): node is ListViewStem {
  return Array.isArray((node as any).children);
}

