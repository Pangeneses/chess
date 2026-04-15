export interface MemoryType {
  PropertyFlags: number;
  HeapIndex: number;
}

export interface MemoryHeap {
  Size: number;
  Flags: number;
}

export interface Memory {
  SchemaID: string;
  MemoryTypeCount: number;
  MemoryTypes: MemoryType[];
  MemoryHeapCount: number;
  MemoryHeaps: MemoryHeap[];
  TotalBudget: number;
  AllocationCount: number;
  AllocationIDs: string[];
  Comments: string;
}

export interface MemoryExtended extends Memory {
  MemoryID: string;
  CreatedDate: string;
}