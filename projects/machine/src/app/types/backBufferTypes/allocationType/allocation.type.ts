export interface Allocation {
  SchemaID: string;
  AllocationSize: number;
  MemoryTypeIndex: number;
  Size: number;
  Alignment: number;
  MemoryTypeBits: number;
  DeviceMemoryID: string;
  MappedOffset: number;
  MappedSize: number;
  IsMapped: boolean;
  Comments: string;
}

export interface AllocationExtended extends Allocation {
  AllocationID: string;
  CreatedDate: string;
}