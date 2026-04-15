export interface FamilyProperties {
  QueueFlags: number;
  QueueCount: number;
  TimestampValidBits: number;
  MinImageTransferGranularityWidth: number;
  MinImageTransferGranularityHeight: number;
  MinImageTransferGranularityDepth: number;
}

export interface CreateInfo {
  QueueFamilyIndex: number;
  QueueCount: number;
  PriorityCount: number;
  Priority: number[];
}

export interface Queue {
  SchemaID: string;
  GraphicsFamily: number;
  ComputeFamily: number;
  TransferFamily: number;
  PresentFamily: number;
  FamilyCount: number;
  QueueFamilyProperties: FamilyProperties[];
  CreateInfoCount: number;
  QueueCreateInfo: CreateInfo[];
  Comments: string;
}

export interface QueueExtended extends Queue {
  QueueID: string;
  CreatedDate: string;
}
