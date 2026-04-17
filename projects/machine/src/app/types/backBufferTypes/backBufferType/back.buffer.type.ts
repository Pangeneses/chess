export interface BackBuffer {
  SchemaID: string;
  MMM: string;
  InstanceID: string;
  SurfaceID: string;
  DeviceID: string;
  QueueID: string;
  CMDBufferID: string;
  SemaphoreID: string;
  BufferID: string;
  BarrierID: string;
  MemoryID: string;
  AllocationID: string;
  ManPages: string;
  Comments: string;
}

export interface BackBufferExtended extends BackBuffer {
  BackbufferID: string;
  CreatedDate: string;
}