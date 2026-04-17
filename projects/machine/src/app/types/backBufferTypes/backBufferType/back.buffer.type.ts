export interface BackBuffer {
  SchemaID: string;
  MMM: string;
  InstanceRefID: string;
  SurfaceRefID: string;
  DeviceRefID: string;
  QueueRefID: string;
  CMDBufferRefID: string;
  SemaphoreRefID: string;
  BufferRefID: string;
  BarrierRefID: string;
  MemoryRefID: string;
  AllocationRefID: string;
  ManPages: string;
  Comments: string;
}

export interface BackBufferExtended extends BackBuffer {
  BackbufferID: string;
  CreatedDate: string;
}