export interface MemoryType {
    PropertyFlags: number;
    HeapIndex: number;
}
  
export interface MemoryHeap {
    Size: number;
    Flags: number;
}

export interface GfxBuffer {
  SchemaID: string;
  Size: number;
  Usage: number;
  SharingMode: number;
  QueueFamilyIndices: number;
  MemorySize: number;
  MemoryAlignment: number;
  MemoryTypBits: number;
  AllocationSize: number;
  AllocationMemoryTypeIndex: number;
  PhysDeviceMemoryTypeCount: number;
  PhysDeviceMemoryType: MemoryType[];
  PhysDeviceMemoryHeapCount: number;
  PhysDeviceMemoryHeap: MemoryHeap[];
  DeviceSize: number;
  Comments: string;
}

export interface GfxBufferExtended extends GfxBuffer {
  GfxBufferID: string;
  CreatedDate: string;
}