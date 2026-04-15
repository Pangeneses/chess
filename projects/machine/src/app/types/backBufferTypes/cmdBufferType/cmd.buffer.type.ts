export interface CMDBuffer {
  SchemaID: string;
  CommandQueueFamilyIndex: number;
  CommandQueueFlags: number;
  CommandBufferLevel: number;
  CommandBufferCount: number;
  Comments: string;
}

export interface CMDBufferExtended extends CMDBuffer {
  CMDBufferID: string;
  CreatedDate: string;
}
